import type { ApiClient } from "@/client.js";
import type { CertificateVerification } from "@/datatypes/index.js";

/**
 * Service for verifying redaction certificates by their public reference,
 * independent of the workspace that issued them.
 */
export class Certificates {
	#api: ApiClient;

	constructor(api: ApiClient) {
		this.#api = api;
	}

	/**
	 * Verify a certificate by its public reference.
	 *
	 * Resolves the `CERT-`-prefixed reference to what the redaction withheld and
	 * disclosed, the output it vouches for, who issued it, and where it stands
	 * now (`status`, `approval`) — so a recipient can confirm a document was
	 * redacted as its certificate claims.
	 *
	 * @param reference - The certificate's public reference (`CERT-########`)
	 * @returns Promise that resolves with the certificate verification
	 * @throws {ApiError} if the request fails (404 when the reference is unknown)
	 */
	async verify(reference: string): Promise<CertificateVerification> {
		const { data } = await this.#api.GET("/certificates/{reference}", {
			params: { path: { reference } },
		});
		return data!;
	}
}
