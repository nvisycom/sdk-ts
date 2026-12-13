import type { Middleware } from "openapi-fetch";
import type { ErrorResponse } from "@/datatypes/index.js";
import { NvisyApiError, NvisyError } from "@/errors.js";

/**
 * Middleware that automatically throws NvisyApiError for error responses.
 * This replaces the need for manual checks in services.
 */
export const errorMiddleware: Middleware = {
	async onResponse({ response }) {
		// 304 Not Modified is not `ok` per fetch, but it is a successful answer
		// to a conditional request (the caller's cached copy is still valid), not
		// an API error. Let it through for the service method to handle.
		if (!response.ok && response.status !== 304) {
			// Error bodies are JSON, but a gateway or proxy can return a non-JSON
			// error (an HTML 502, an empty 504) the API never produced. Parsing
			// that must not swallow the HTTP status: fall back to one built from
			// the status so callers can still branch on it (isRetryable, etc.).
			let error: ErrorResponse;
			try {
				error = (await response.clone().json()) as ErrorResponse;
			} catch {
				error = {
					name: "HttpError",
					message: response.statusText || `HTTP ${response.status}`,
				};
			}
			throw new NvisyApiError(error, response.status);
		}
		return response;
	},

	onError({ error }) {
		// Wrap fetch errors (network failures, CORS, etc.) in NvisyError
		if (error instanceof Error) {
			throw new NvisyError(error.message);
		}
		throw new NvisyError("An unknown network error occurred");
	},
};
