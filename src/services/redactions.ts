import type { ApiClient } from "@/client.js";
import type {
	CursorPagination,
	WorkspaceRedactionCertificate,
	WorkspaceRedactionResultPage,
	WorkspaceRedactionReview,
	WorkspaceRedactionsQuery,
} from "@/datatypes/index.js";

/**
 * Service for workspace redactions, independent of the detection they came
 * from.
 */
export class Redactions {
	#api: ApiClient;

	constructor(api: ApiClient) {
		this.#api = api;
	}

	/**
	 * List all redactions in a workspace
	 * @param workspaceId - Workspace id
	 * @param query - Optional pagination and filters (detectionId, documentId,
	 *   limit, after)
	 * @returns Promise that resolves with a paginated list of redactions
	 * @throws {ApiError} if the request fails
	 */
	async listRedactions(
		workspaceId: string,
		query?: CursorPagination & WorkspaceRedactionsQuery,
	): Promise<WorkspaceRedactionResultPage> {
		const { data } = await this.#api.GET(
			"/workspaces/{workspaceId}/redactions",
			{
				params: { path: { workspaceId }, query },
			},
		);
		return data!;
	}

	/**
	 * Get a redaction's review audit.
	 *
	 * Returns the applied report — every entity's trail, from detection through
	 * the reviewer decisions in force at redaction — with the accounts those
	 * decisions name resolved so a client can show who decided each one.
	 *
	 * @param workspaceId - Workspace id
	 * @param redactionId - Redaction ID
	 * @returns Promise that resolves with the review audit
	 * @throws {ApiError} if the request fails
	 */
	async getReview(
		workspaceId: string,
		redactionId: string,
	): Promise<WorkspaceRedactionReview> {
		const { data } = await this.#api.GET(
			"/workspaces/{workspaceId}/redactions/{redactionId}/review",
			{
				params: { path: { workspaceId, redactionId } },
			},
		);
		return data!;
	}

	/**
	 * Get a redaction's certificate.
	 *
	 * The tamper-evident record of what the redaction withheld, what it left
	 * visible and why, the files it read and wrote, and the policies it ran
	 * under — plus where it stands now (`status`), where its review stands
	 * (`approval`), the activity timeline over the file's life, and the issuer,
	 * with the accounts it names resolved.
	 *
	 * @param workspaceId - Workspace id
	 * @param redactionId - Redaction ID
	 * @returns Promise that resolves with the redaction certificate
	 * @throws {ApiError} if the request fails
	 */
	async getCertificate(
		workspaceId: string,
		redactionId: string,
	): Promise<WorkspaceRedactionCertificate> {
		const { data } = await this.#api.GET(
			"/workspaces/{workspaceId}/redactions/{redactionId}/certificate",
			{
				params: { path: { workspaceId, redactionId } },
			},
		);
		return data!;
	}

	/**
	 * Download a redaction's certificate as a PDF.
	 *
	 * Returns the raw `Response` (`application/pdf`) so callers can stream or
	 * save the file themselves.
	 *
	 * @param workspaceId - Workspace id
	 * @param redactionId - Redaction ID
	 * @returns Promise that resolves with the PDF file response
	 * @throws {ApiError} if the request fails
	 */
	async downloadCertificate(
		workspaceId: string,
		redactionId: string,
	): Promise<Response> {
		const { response } = await this.#api.GET(
			"/workspaces/{workspaceId}/redactions/{redactionId}/certificate/pdf",
			{
				params: { path: { workspaceId, redactionId } },
				parseAs: "stream",
			},
		);
		return response;
	}
}
