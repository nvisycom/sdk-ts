import type { Middleware } from "openapi-fetch";

/**
 * Creates a logging middleware for debugging requests and responses.
 *
 * Logs request method, URL, response status, and timing to console.
 */
export function createLoggingMiddleware(): Middleware {
	return {
		async onRequest({ request }) {
			const start = performance.now();
			(request as Request & { _startTime?: number })._startTime = start;
			return request;
		},

		async onResponse({ request, response }) {
			const start =
				(request as Request & { _startTime?: number })._startTime ??
				performance.now();
			const duration = Math.round(performance.now() - start);
			const url = new URL(request.url);

			console.log(
				`[nvisy] ${request.method} ${url.pathname} ${response.status} (${duration}ms)`,
			);

			// 304 is not `ok` but is a successful conditional-request answer with
			// no body; only dump the body for genuine error responses.
			if (!response.ok && response.status !== 304) {
				const cloned = response.clone();
				try {
					const body = await cloned.json();
					console.error("[nvisy] Response:", JSON.stringify(body, null, 2));
				} catch {
					const text = await cloned.text();
					if (text) console.error("[nvisy] Response:", text);
				}
			}

			return response;
		},

		onError({ request, error }) {
			const start =
				(request as Request & { _startTime?: number })._startTime ??
				performance.now();
			const duration = Math.round(performance.now() - start);
			const url = new URL(request.url);

			console.error(
				`[nvisy] ${request.method} ${url.pathname} ERROR (${duration}ms):`,
				error instanceof Error ? error.message : error,
			);
		},
	};
}
