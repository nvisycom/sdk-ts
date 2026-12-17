import type { ApiClient } from "@/client.js";
import type {
	Artifacts,
	CreateWorkspaceDetection,
	CursorPagination,
	DetectionStatusEvent,
	DetectionTreePage,
	EditWorkspaceDetection,
	ExportQuery,
	LabelCatalog,
	PartEntity,
	RedactWorkspaceDetection,
	ReportSummary,
	WorkspaceDetection,
	WorkspaceDetectionPage,
	WorkspaceDetectionsQuery,
	WorkspaceRedactionResult,
	WorkspaceRedactionResultPage,
} from "@/datatypes/index.js";
import { NvisyError } from "@/errors.js";
import { parseSseStream } from "@/services/sse.js";

/**
 * Service for detections (one analysis pass of a document against policies)
 * and the redactions produced from them.
 */
export class Detections {
	#api: ApiClient;

	constructor(api: ApiClient) {
		this.#api = api;
	}

	/**
	 * List all detections in a workspace
	 * @param workspaceId - Workspace id
	 * @param query - Optional pagination and filters (status, documentId,
	 *   policyId, triggeredBy, limit, after)
	 * @returns Promise that resolves with a paginated list of detections
	 * @throws {ApiError} if the request fails
	 */
	async listDetections(
		workspaceId: string,
		query?: CursorPagination & WorkspaceDetectionsQuery,
	): Promise<WorkspaceDetectionPage> {
		const { data } = await this.#api.GET(
			"/workspaces/{workspaceId}/detections",
			{
				params: { path: { workspaceId }, query },
			},
		);
		return data!;
	}

	/**
	 * Start a new detection over a document.
	 *
	 * The request's `source` chooses what to detect against: `"policies"` runs
	 * the workspace policies named in `policyIds`, while `"labels"` runs the
	 * built-in `labels` as a derived policy. It returns the detection in the
	 * `pending` state; the analysis runs in the background. Watch its progress
	 * with {@link streamEvents} (or re-read it), then read the findings with
	 * {@link listEntities} once it is `complete`.
	 *
	 * @param workspaceId - Workspace id
	 * @param detection - Detection creation request: `documentId`, a `source`
	 *   discriminator (`"policies"` with `policyIds`, or `"labels"` with
	 *   `labels`), and optional `scope` and `retentionOverride`
	 * @param idempotencyKey - Optional client-chosen key; repeating a request
	 *   with the same key returns the original detection instead of starting a
	 *   new one
	 * @returns Promise that resolves with the created detection
	 * @throws {ApiError} if the request fails
	 */
	async createDetection(
		workspaceId: string,
		detection: CreateWorkspaceDetection,
		idempotencyKey?: string,
	): Promise<WorkspaceDetection> {
		const { data } = await this.#api.POST(
			"/workspaces/{workspaceId}/detections",
			{
				params: {
					path: { workspaceId },
					header: idempotencyKey
						? { "Idempotency-Key": idempotencyKey }
						: undefined,
				},
				body: detection,
			},
		);
		return data!;
	}

	/**
	 * Get detection details by ID
	 * @param workspaceId - Workspace id
	 * @param detectionId - Detection ID
	 * @returns Promise that resolves with the detection details
	 * @throws {ApiError} if the request fails
	 */
	async getDetection(
		workspaceId: string,
		detectionId: string,
	): Promise<WorkspaceDetection> {
		const { data } = await this.#api.GET(
			"/workspaces/{workspaceId}/detections/{detectionId}",
			{
				params: { path: { workspaceId, detectionId } },
			},
		);
		return data!;
	}

	/**
	 * List detection trees across a workspace, newest first. Each tree holds a
	 * detection's input document metadata, intermediate availability, and live
	 * redacted outputs (newest first). No file content is embedded.
	 * @param workspaceId - Workspace id
	 * @param query - Optional pagination and filters (status, documentId,
	 *   policyId, triggeredBy, search, limit, after)
	 * @returns Promise that resolves with a paginated list of detection trees
	 * @throws {ApiError} if the request fails
	 */
	async listDetectionTrees(
		workspaceId: string,
		query?: CursorPagination & WorkspaceDetectionsQuery,
	): Promise<DetectionTreePage> {
		const { data } = await this.#api.GET(
			"/workspaces/{workspaceId}/detections/trees",
			{
				params: { path: { workspaceId }, query },
			},
		);
		return data!;
	}

	/**
	 * Set a detection's accumulated reviewer edits (suppress a false positive,
	 * retag a detection, or add one the analysis missed), or clear them by
	 * omitting `edits`. The edits persist on the detection and are layered over
	 * its analysis at redact time. Pass the `editSetRev` you last read; a stale
	 * value is rejected with 409.
	 * @param workspaceId - Workspace id
	 * @param detectionId - Detection ID
	 * @param edits - The expected `editSetRev` and the reviewer edits to
	 *   persist; omit `edits` to clear the detection's stored edits
	 * @returns Promise that resolves with the updated detection
	 * @throws {ApiError} if the request fails
	 */
	async editDetection(
		workspaceId: string,
		detectionId: string,
		edits: EditWorkspaceDetection,
	): Promise<WorkspaceDetection> {
		const { data } = await this.#api.PATCH(
			"/workspaces/{workspaceId}/detections/{detectionId}",
			{
				params: { path: { workspaceId, detectionId } },
				body: edits,
			},
		);
		return data!;
	}

	/**
	 * List a detection's entities, without their trails.
	 *
	 * Returns a {@link ReportSummary} — the report's entities shaped like the
	 * report, each with what it says, whether a reviewer suppressed it, and
	 * where it came from. For one entity's full trail, use {@link getEntity}.
	 *
	 * The endpoint supports conditional requests (`If-None-Match` / `ETag`); to
	 * revalidate a cached copy, call it through {@link Nvisy.api} directly.
	 *
	 * @param workspaceId - Workspace id
	 * @param detectionId - Detection ID
	 * @returns Promise that resolves with the report summary
	 * @throws {ApiError} if the request fails
	 */
	async listEntities(
		workspaceId: string,
		detectionId: string,
	): Promise<ReportSummary> {
		const { data } = await this.#api.GET(
			"/workspaces/{workspaceId}/detections/{detectionId}/entities",
			{
				params: { path: { workspaceId, detectionId } },
			},
		);
		return data!;
	}

	/**
	 * Get one entity of a detection, with its full audit trail.
	 *
	 * The endpoint supports conditional requests (`If-None-Match` / `ETag`); to
	 * revalidate a cached copy, call it through {@link Nvisy.api} directly.
	 *
	 * @param workspaceId - Workspace id
	 * @param detectionId - Detection ID
	 * @param entityId - Entity ID within the detection's report
	 * @returns Promise that resolves with the entity and its trail
	 * @throws {ApiError} if the request fails
	 */
	async getEntity(
		workspaceId: string,
		detectionId: string,
		entityId: string,
	): Promise<PartEntity> {
		const { data } = await this.#api.GET(
			"/workspaces/{workspaceId}/detections/{detectionId}/entities/{entityId}",
			{
				params: { path: { workspaceId, detectionId, entityId } },
			},
		);
		return data!;
	}

	/**
	 * Get the labels a reviewer may give a finding of the detection.
	 *
	 * Returns a {@link LabelCatalog} — every label the detection's policies
	 * scope, at the versions the detection ran, in the same shape as the label
	 * capabilities ({@link Capabilities.listLabels}). Editing the detection
	 * (via {@link editDetection}) with any other label is refused. 409s until
	 * the detection is analyzed.
	 *
	 * @param workspaceId - Workspace id
	 * @param detectionId - Detection ID
	 * @returns Promise that resolves with the detection's label catalog
	 * @throws {ApiError} if the request fails
	 */
	async getLabels(
		workspaceId: string,
		detectionId: string,
	): Promise<LabelCatalog> {
		const { data } = await this.#api.GET(
			"/workspaces/{workspaceId}/detections/{detectionId}/labels",
			{
				params: { path: { workspaceId, detectionId } },
			},
		);
		return data!;
	}

	/**
	 * Get a detection's enrichment intermediates.
	 *
	 * Returns `Artifacts` — the modality-tagged `parts`, each an image's OCR
	 * layout, an audio clip's transcript, or tokenized text — so a client can
	 * search the extracted content and add entities the analysis missed. A
	 * detection whose analysis ran no enricher has no intermediates and 404s.
	 *
	 * @param workspaceId - Workspace id
	 * @param detectionId - Detection ID
	 * @returns Promise that resolves with the enrichment artifacts
	 * @throws {ApiError} if the request fails (404 when there are none)
	 */
	async getIntermediates(
		workspaceId: string,
		detectionId: string,
	): Promise<Artifacts> {
		const { data } = await this.#api.GET(
			"/workspaces/{workspaceId}/detections/{detectionId}/intermediates",
			{
				params: { path: { workspaceId, detectionId } },
			},
		);
		return data!;
	}

	/**
	 * Download a detection's report as a file.
	 *
	 * `format` is `csv` (default) — a zip of entities.csv, trail.csv, and
	 * reviews.csv — or `json`, a pretty-printed JSON file.
	 *
	 * @param workspaceId - Workspace id
	 * @param detectionId - Detection ID
	 * @param query - Optional output format (`csv` default, or `json`)
	 * @returns Promise that resolves with the file response
	 * @throws {ApiError} if the request fails
	 */
	async downloadReport(
		workspaceId: string,
		detectionId: string,
		query?: ExportQuery,
	): Promise<Response> {
		const { response } = await this.#api.GET(
			"/workspaces/{workspaceId}/detections/{detectionId}/report",
			{
				params: { path: { workspaceId, detectionId }, query },
				parseAs: "stream",
			},
		);
		return response;
	}

	/**
	 * Open the raw Server-Sent Events stream of a detection's status changes.
	 *
	 * Returns the underlying `Response` so callers can handle the
	 * `text/event-stream` body themselves. Most callers want
	 * {@link streamEvents}, which parses each frame into a typed
	 * {@link DetectionStatusEvent}.
	 *
	 * @param workspaceId - Workspace id
	 * @param detectionId - Detection ID
	 * @returns Promise that resolves with the event-stream response
	 * @throws {ApiError} if the request fails
	 */
	async events(workspaceId: string, detectionId: string): Promise<Response> {
		const { response } = await this.#api.GET(
			"/workspaces/{workspaceId}/detections/{detectionId}/events",
			{
				params: { path: { workspaceId, detectionId } },
				parseAs: "stream",
			},
		);
		return response;
	}

	/**
	 * Stream a detection's status changes as Server-Sent Events.
	 *
	 * Yields the current status immediately, then each transition, and ends
	 * once the detection settles. Break out of the loop to close the stream
	 * early. For the raw response, use {@link events}.
	 *
	 * @param workspaceId - Workspace id
	 * @param detectionId - Detection ID
	 * @yields each {@link DetectionStatusEvent} as it arrives
	 * @throws {ApiError} if the request fails to open
	 * @throws {NvisyError} if the response has no readable body
	 */
	async *streamEvents(
		workspaceId: string,
		detectionId: string,
	): AsyncGenerator<DetectionStatusEvent> {
		const response = await this.events(workspaceId, detectionId);
		if (!response.body) {
			throw new NvisyError("Event stream response has no body");
		}
		for await (const event of parseSseStream(response.body)) {
			// The server names every frame `status`; ignore anything else.
			if (event.event === "status") {
				yield JSON.parse(event.data) as DetectionStatusEvent;
			}
		}
	}

	/**
	 * List the redactions produced from a detection
	 * @param workspaceId - Workspace id
	 * @param detectionId - Detection ID
	 * @param query - Optional pagination (limit, after)
	 * @returns Promise that resolves with a paginated list of redactions
	 * @throws {ApiError} if the request fails
	 */
	async listRedactions(
		workspaceId: string,
		detectionId: string,
		query?: CursorPagination,
	): Promise<WorkspaceRedactionResultPage> {
		const { data } = await this.#api.GET(
			"/workspaces/{workspaceId}/detections/{detectionId}/redactions",
			{
				params: { path: { workspaceId, detectionId }, query },
			},
		);
		return data!;
	}

	/**
	 * Redact a detection, producing a redaction result. Applies the detection's
	 * policies to its stored analysis, with the detection's accumulated reviewer
	 * edits (set via {@link editDetection}) layered on first. A detection can be
	 * redacted more than once.
	 * @param workspaceId - Workspace id
	 * @param detectionId - Detection ID
	 * @param redaction - Optional request body; pass `key` when a policy uses the
	 *   `encrypt` or `hmac_hash` operator. The key is used for this request only
	 *   and never stored — reuse the same key to re-redact consistently.
	 * @returns Promise that resolves with the created redaction result
	 * @throws {ApiError} if the request fails
	 */
	async createRedaction(
		workspaceId: string,
		detectionId: string,
		redaction?: RedactWorkspaceDetection,
	): Promise<WorkspaceRedactionResult> {
		const { data } = await this.#api.POST(
			"/workspaces/{workspaceId}/detections/{detectionId}/redactions",
			{
				params: { path: { workspaceId, detectionId } },
				body: redaction,
			},
		);
		return data!;
	}
}
