#!/usr/bin/env sh
# Decide whether to run the OpenAPI breaking-change diff, from the spec's
# presence on each side of a pull request:
#   base absent  -> nothing to diff against (base branch predates the spec); skip.
#   head absent  -> the PR removes the spec, which drops the whole contract; fail.
#   both present -> run the diff.
#
# Usage: check-spec-presence.sh <base-ref>
#   e.g. check-spec-presence.sh "origin/main"
#
# Writes `diffable=true|false` to $GITHUB_OUTPUT when set (CI); otherwise prints
# the decision, so it can be run and tested locally. Exits non-zero only when the
# head spec was removed.
set -eu

SPEC="src/schema/openapi.json"
BASE="${1:?usage: check-spec-presence.sh <base-ref>}"

if git cat-file -e "${BASE}:${SPEC}" 2>/dev/null; then
	base_has=1
else
	base_has=0
fi
[ -f "$SPEC" ] && head_has=1 || head_has=0

emit() {
	# `diffable=<value>` to the step output when running under Actions.
	if [ -n "${GITHUB_OUTPUT:-}" ]; then
		echo "diffable=$1" >>"$GITHUB_OUTPUT"
	fi
	echo "diffable=$1"
}

if [ "$base_has" = 0 ]; then
	echo "No committed ${SPEC} on the base branch yet; skipping schema diff."
	emit false
elif [ "$head_has" = 0 ]; then
	echo "::error::${SPEC} was removed in this PR — that drops the API contract."
	exit 1
else
	emit true
fi
