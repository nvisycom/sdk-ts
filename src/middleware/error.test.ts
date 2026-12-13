import { describe, expect, it } from "vitest";
import { NvisyApiError } from "@/errors.js";
import { errorMiddleware } from "@/middleware/error.js";

// The onResponse hook only reads `response`; the rest of the middleware
// callback options are unused, so a bare `{ response }` is enough to drive it.
const call = (response: Response) =>
	// biome-ignore lint/suspicious/noExplicitAny: minimal stub for the hook options
	Promise.resolve(errorMiddleware.onResponse?.({ response } as any));

describe("errorMiddleware.onResponse", () => {
	it("passes a successful response through untouched", async () => {
		const ok = new Response("binary-pdf-bytes", { status: 200 });
		await expect(call(ok)).resolves.toBe(ok);
	});

	it("passes a 304 Not Modified through untouched", async () => {
		// 304 is not `ok`, but it is a successful conditional-request answer, not
		// an API error; the service method reads it, so it must not throw.
		const notModified = new Response(null, {
			status: 304,
			headers: { etag: '"abc123"' },
		});
		await expect(call(notModified)).resolves.toBe(notModified);
	});

	it("throws NvisyApiError from a JSON error body", async () => {
		const res = new Response(
			JSON.stringify({ name: "NotFoundError", message: "missing" }),
			{ status: 404, headers: { "content-type": "application/json" } },
		);
		await expect(call(res)).rejects.toMatchObject({
			name: "NotFoundError",
			message: "missing",
			statusCode: 404,
		});
	});

	it("preserves the status when a gateway returns a non-JSON error body", async () => {
		// An HTML 502 from a proxy: `.json()` throws, but the caller must still
		// see the 502 so it can decide to retry.
		const res = new Response("<html>502 Bad Gateway</html>", {
			status: 502,
			statusText: "Bad Gateway",
		});
		const err = await call(res).catch((e: unknown) => e);
		expect(err).toBeInstanceOf(NvisyApiError);
		expect((err as NvisyApiError).statusCode).toBe(502);
		expect((err as NvisyApiError).isRetryable()).toBe(true);
		expect((err as NvisyApiError).message).toBe("Bad Gateway");
	});
});
