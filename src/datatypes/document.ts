import type { components } from "@/schema/api.js";

type Schemas = components["schemas"];

// Document resources.
/** Represents a document in responses. */
export type WorkspaceDocument = Schemas["WorkspaceDocument"];
/** Full document metadata returned by the read and update endpoints. */
export type WorkspaceDocumentDetails = Schemas["WorkspaceDocumentDetails"];
/** Request to update document metadata. */
export type UpdateWorkspaceDocument = Schemas["UpdateWorkspaceDocument"];
/** Query parameters for listing documents. */
export type ListWorkspaceDocuments = Schemas["ListWorkspaceDocuments"];
/** A document in a list, with where it stands in its workflow. */
export type WorkspaceDocumentSummary = Schemas["WorkspaceDocumentSummary"];
/** A document's latest detection, as its list entry shows it. */
export type WorkspaceDocumentDetection = Schemas["WorkspaceDocumentDetection"];
/** Where an original document stands in its workflow. */
export type DocumentStage = Schemas["DocumentStage"];
/** Paginated document summaries. */
export type WorkspaceDocumentSummaryPage =
	Schemas["WorkspaceDocumentSummaryPage"];
/** How many of a workspace's originals stand at each workflow stage. */
export type WorkspaceDocumentStageCounts =
	Schemas["WorkspaceDocumentStageCounts"];
/**
 * Query parameters for counting a workspace's originals by stage: the list
 * filters (`formats`, `modality`, `search`) that narrow what is counted.
 */
export type CountWorkspaceDocumentStages =
	Schemas["CountWorkspaceDocumentStages"];
/** The kind of a human-facing document. */
export type DocumentKind = Schemas["DocumentKind"];
/** A SHA-256 content hash as a 64-character hex string. */
export type DocumentHash = Schemas["DocumentHash"];
/** A supported file extension. */
export type FormatToken = Schemas["FormatToken"];
/** A supported document modality. */
export type ModalityToken = Schemas["ModalityToken"];

// Bulk deletion.
/** Request to delete several documents in one call. */
export type DeleteWorkspaceDocuments = Schemas["DeleteWorkspaceDocuments"];
/** Result of a bulk document deletion. */
export type WorkspaceDeletedDocuments = Schemas["WorkspaceDeletedDocuments"];
