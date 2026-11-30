#!/usr/bin/env node
/**
 * Schema breaking-change diff.
 *
 * Compares the generated `src/schema/api.d.ts` at two git refs and reports the
 * structural changes a release note must not silently drop. It exists because
 * most of the type surface is re-exported transparently, so an enum rename or a
 * dropped field never shows up in the hand-written datatype layer — the only
 * way to catch it is to diff the generated schema itself.
 *
 * It reports three kinds of change, grouped by whether they can break a
 * consumer:
 *   - TYPES: schema type names added or removed between the two refs.
 *   - ENUMS: string-literal unions (`"a" | "b"`) whose members changed — a
 *     removed or renamed member breaks callers that pass the old value.
 *   - FIELDS: object members added or removed on a named type, and required
 *     vs optional flips — a removed or newly-required field breaks callers.
 *
 * It is a review aid, not a proof: it reads the `.d.ts` with regexes (like
 * audit-coverage), so deeply nested or unusually formatted shapes may be
 * approximate. Treat REMOVED/renamed entries as the breaking ones to document.
 *
 * Exit code is non-zero when any change is found, so a release step can block
 * until the diff has been reviewed (pass `--quiet` to only set the code).
 *
 * Usage:
 *   node scripts/schema-diff.mjs [baseRef] [headRef]
 *   node scripts/schema-diff.mjs v0.63.0 v0.64.0
 *   node scripts/schema-diff.mjs v0.64.0            # headRef defaults to HEAD
 *   node scripts/schema-diff.mjs                    # base = latest vX.Y.Z tag
 *
 * With no base, it diffs the most recent `vX.Y.Z` tag against the working tree,
 * which is the pre-release check: "what breaks since the last release?"
 */
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SCHEMA_PATH = "src/schema/api.d.ts";

const args = process.argv.slice(2).filter((a) => a !== "--quiet");
const quiet = process.argv.includes("--quiet");

function git(...cmd) {
	return execFileSync("git", cmd, { cwd: root, encoding: "utf8" });
}

/** Most recent release tag (vX.Y.Z), by version order. */
function latestReleaseTag() {
	const tags = git(
		"tag",
		"--list",
		"v[0-9]*.[0-9]*.[0-9]*",
		"--sort=-v:refname",
	)
		.split("\n")
		.map((t) => t.trim())
		// The glob also admits prerelease tags (`v1.1.0-rc.1`); in version order a
		// prerelease can sort above the stable release it precedes, so an anchored
		// filter is needed to compare against the last *stable* release only.
		.filter((t) => /^v[0-9]+\.[0-9]+\.[0-9]+$/.test(t));
	if (!tags.length) {
		throw new Error("no vX.Y.Z tags found; pass an explicit base ref");
	}
	return tags[0];
}

/** Read the schema file at a ref ("" / "WORKTREE" = current working tree). */
function readSchema(ref) {
	if (!ref || ref === "WORKTREE") {
		return execFileSync("cat", [SCHEMA_PATH], { cwd: root, encoding: "utf8" });
	}
	return git("show", `${ref}:${SCHEMA_PATH}`);
}

const baseRef = args[0] ?? latestReleaseTag();
const headRef = args[1] ?? "WORKTREE";

/**
 * Parse the `schemas:` block into a map of type name -> raw body text. Each
 * top-level schema is two tabs deep: `\t\tName: <body>` up to the next
 * two-tab key. Good enough to compare members per type.
 */
function parseSchemas(src) {
	const lines = src.split("\n");
	const start = lines.findIndex((l) => /^\tschemas:\s*\{/.test(l));
	const map = new Map();
	if (start < 0) return map;
	let name = null;
	let buf = [];
	for (let i = start + 1; i < lines.length; i++) {
		const line = lines[i];
		// End of the schemas block: a single-tab closing brace.
		if (/^\t\};?\s*$/.test(line)) break;
		const head = line.match(/^\t\t([A-Za-z0-9_]+):/);
		if (head) {
			if (name) map.set(name, buf.join("\n"));
			name = head[1];
			buf = [line];
		} else if (name) {
			buf.push(line);
		}
	}
	if (name) map.set(name, buf.join("\n"));
	return map;
}

/**
 * String-literal union members in a type body. openapi-typescript renders a
 * string enum in three shapes, all of which we capture:
 *   - a discriminant / single-value field: `kind: "foo";`
 *   - a bare multiline union arm: `| "foo"` / `"foo" | "bar"`
 *   - a compact named union on one line: `ApiTokenType: "a" | "b" | "c";`
 *     (how a top-level string enum is rendered — the first body line is the
 *     `Name:` declaration itself).
 * Type references (`components["schemas"]["X"]`) and prose in doc comments are
 * excluded. We only read quoted members from a line that, after dropping an
 * optional `Name:` prefix, is nothing but a string-literal union — so a field
 * whose type merely *contains* a quoted string elsewhere is never miscounted.
 */
function enumMembers(body) {
	const set = new Set();
	for (const rawLine of body.split("\n")) {
		const line = rawLine.trim();
		// Skip comment/doc lines entirely — prose there is never a member.
		if (line.startsWith("*") || line.startsWith("/*") || line.startsWith("//"))
			continue;
		// A `components["schemas"]["Name"]` reference is a type ref, not a member.
		if (line.includes('["schemas"]')) continue;

		// Drop an optional `name:` / `Name:` prefix, so a discriminant field and a
		// named top-level union are handled by the same union test below.
		const rhs = line.replace(/^[A-Za-z_][A-Za-z0-9_]*\??:\s*/, "");

		// The remainder must be a pure string-literal union: `"a"`, `| "a"`,
		// `"a" | "b" | "c"`, optionally terminated by `;`. Nothing else.
		if (/^\|?\s*"[^"]+"(\s*\|\s*"[^"]+")*\s*;?$/.test(rhs)) {
			for (const m of rhs.matchAll(/"([^"]+)"/g)) set.add(m[1]);
		}
	}
	return set;
}

/**
 * Object member names declared in a type body, with their optional flag.
 * Discriminator keys (`kind`/`mode`/`modality`) are kept: their literal values
 * are tracked by `enumMembers`, but their presence and requiredness are a
 * separate contract — dropping `kind` or making `mode?` required still breaks
 * callers, so the field diff must see them.
 */
function fieldFlags(body) {
	const fields = new Map();
	for (const line of body.split("\n")) {
		const m = line.match(/^\t{3,}([A-Za-z_][A-Za-z0-9_]*)(\??):/);
		if (!m) continue;
		fields.set(m[1], m[2] === "?");
	}
	return fields;
}

function diffSets(a, b) {
	const added = [...b].filter((x) => !a.has(x));
	const removed = [...a].filter((x) => !b.has(x));
	return { added, removed };
}

const baseSchemas = parseSchemas(readSchema(baseRef));
const headSchemas = parseSchemas(readSchema(headRef));

const report = { types: { added: [], removed: [] }, enums: [], fields: [] };

// TYPES
{
	const { added, removed } = diffSets(
		new Set(baseSchemas.keys()),
		new Set(headSchemas.keys()),
	);
	report.types.added = added.sort();
	report.types.removed = removed.sort();
}

// ENUMS + FIELDS for types present in both
for (const [name, headBody] of headSchemas) {
	const baseBody = baseSchemas.get(name);
	if (baseBody === undefined) continue;
	if (baseBody === headBody) continue;

	const e = diffSets(enumMembers(baseBody), enumMembers(headBody));
	if (e.added.length || e.removed.length) {
		report.enums.push({
			name,
			added: e.added.sort(),
			removed: e.removed.sort(),
		});
	}

	const bf = fieldFlags(baseBody);
	const hf = fieldFlags(headBody);
	const fd = diffSets(new Set(bf.keys()), new Set(hf.keys()));
	// A field new to this type: required is breaking for an input shape (callers
	// must now supply it), optional is additive. Split the two so the breaking
	// count only picks up the required ones.
	const addedRequired = fd.added.filter((k) => hf.get(k) === false);
	const addedOptional = fd.added.filter((k) => hf.get(k) === true);
	// A field present before whose optionality flipped.
	const nowRequired = [...hf]
		.filter(([k, opt]) => !opt && bf.get(k) === true)
		.map(([k]) => k);
	const nowOptional = [...hf]
		.filter(([k, opt]) => opt && bf.get(k) === false)
		.map(([k]) => k);
	if (
		fd.added.length ||
		fd.removed.length ||
		nowRequired.length ||
		nowOptional.length
	) {
		report.fields.push({
			name,
			added: addedOptional.sort(),
			addedRequired: addedRequired.sort(),
			removed: fd.removed.sort(),
			nowRequired: nowRequired.sort(),
			nowOptional: nowOptional.sort(),
		});
	}
}

const breaking =
	report.types.removed.length +
	report.enums.filter((e) => e.removed.length).length +
	report.fields.filter(
		(f) => f.removed.length || f.nowRequired.length || f.addedRequired.length,
	).length;

if (!quiet) {
	const head = headRef === "WORKTREE" ? "working tree" : headRef;
	console.log(`Schema diff: ${baseRef} -> ${head}\n`);

	console.log(
		`TYPES  added: ${report.types.added.length}  removed: ${report.types.removed.length}`,
	);
	for (const t of report.types.removed) console.log(`  - ${t}  (REMOVED)`);
	for (const t of report.types.added) console.log(`  + ${t}`);

	console.log(`\nENUMS changed: ${report.enums.length}`);
	for (const e of report.enums) {
		const parts = [];
		if (e.removed.length) parts.push(`removed [${e.removed.join(", ")}]`);
		if (e.added.length) parts.push(`added [${e.added.join(", ")}]`);
		const flag = e.removed.length ? " (BREAKING)" : "";
		console.log(`  ~ ${e.name}: ${parts.join("; ")}${flag}`);
	}

	console.log(`\nFIELDS changed: ${report.fields.length}`);
	for (const f of report.fields) {
		const parts = [];
		if (f.removed.length) parts.push(`removed [${f.removed.join(", ")}]`);
		if (f.nowRequired.length)
			parts.push(`now-required [${f.nowRequired.join(", ")}]`);
		if (f.addedRequired.length)
			parts.push(`added-required [${f.addedRequired.join(", ")}]`);
		if (f.added.length) parts.push(`added [${f.added.join(", ")}]`);
		if (f.nowOptional.length)
			parts.push(`now-optional [${f.nowOptional.join(", ")}]`);
		const flag =
			f.removed.length || f.nowRequired.length || f.addedRequired.length
				? " (BREAKING)"
				: "";
		console.log(`  ~ ${f.name}: ${parts.join("; ")}${flag}`);
	}

	console.log(
		`\n${breaking} potentially breaking change(s). Document every REMOVED / renamed / now-required entry in the changelog.`,
	);
}

process.exit(breaking > 0 ? 1 : 0);
