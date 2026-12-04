import type { components } from "@/schema/api.js";

type Schemas = components["schemas"];

// Workspace resources.
/** Workspace response. */
export type Workspace = Schemas["Workspace"];
/** Request payload for creating a new workspace. */
export type CreateWorkspace = Schemas["CreateWorkspace"];
/** Request payload to update an existing workspace. */
export type UpdateWorkspace = Schemas["UpdateWorkspace"];
/** The role and permission level of a workspace member. */
export type WorkspaceRole = Schemas["WorkspaceRole"];
/** Generic paginated response wrapper. */
export type WorkspacePage = Schemas["WorkspacePage"];

// Workspace settings: default retention and raster policy.
/**
 * Typed workspace settings, the JSON stored in the `workspaces.settings`
 * column.
 */
export type WorkspaceSettings = Schemas["WorkspaceSettings"];
/**
 * How a workspace's document pages are rasterised to images for OCR during
 * detection.
 */
export type RasterPolicy = Schemas["RasterPolicy"];

// Retention: shared rule, workspace defaults, per-detection override.
/** How long a class of data is retained. */
export type Retention = Schemas["Retention"];
/**
 * Retention for every scope. Missing fields default to ephemeral retention,
 * so an empty settings blob deletes each class of data as soon as it has been
 * processed.
 */
export type RetentionSettings = Schemas["RetentionSettings"];
/**
 * A detection's optional per-scope override of the workspace retention. A
 * `None` field inherits the workspace value for that scope.
 */
export type RetentionOverride = Schemas["RetentionOverride"];

// Review approval policy: who may approve and how many approvals are needed.
/**
 * The review approval policy: whether every redaction needs an approved review
 * before it is final (`required`), whether a review's author may approve it
 * (`authorCanApprove`), how many distinct reviewers must approve before a
 * review reaches `approved` (`minApprovals`), and whether a redacted file can
 * be downloaded only once a review has approved it (`gateDownloads`).
 */
export type ReviewSettings = Schemas["ReviewSettings"];
