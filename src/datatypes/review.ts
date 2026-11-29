import type { components } from "@/schema/api.js";

type Schemas = components["schemas"];

// Document reviews: assigning a document to a reviewer and tracking the review
// through its lifecycle, with a timeline of events.

// Review resources.
/**
 * Response type for a review: a named discussion on a document with an
 * explicit approval lifecycle (0..N per document, concurrent per audience),
 * opened explicitly. It carries a `reviewStatus`, a `displayName`, its
 * `author`, the `documentId` under review, its `assignees` (0..N reviewers),
 * their `approvals` (each naming the redaction it endorses), and, once a
 * quorum endorses the same one, the approved `redactionId` as its output; its
 * stream is a `WorkspaceReviewEntry` timeline.
 */
export type WorkspaceReview = Schemas["WorkspaceReview"];
/** Request payload to open a review on a document. */
export type CreateWorkspaceReview = Schemas["CreateWorkspaceReview"];
/** Request payload to rename a review (set its title). */
export type RenameWorkspaceReview = Schemas["RenameWorkspaceReview"];
/**
 * Request payload to approve a review: the `redactionId` of the document
 * redaction being approved. Once enough reviewers approve the same redaction,
 * it becomes the review's output.
 */
export type ApproveWorkspaceReview = Schemas["ApproveWorkspaceReview"];
/**
 * One assignee's approval on a review: who approved, when, and the redaction
 * they endorsed. The review is approved once enough approvals name the same
 * redaction.
 */
export type WorkspaceReviewApproval = Schemas["WorkspaceReviewApproval"];
/** Generic paginated response wrapper. */
export type WorkspaceReviewPage = Schemas["WorkspaceReviewPage"];
/** Query parameters for listing a workspace's reviews (the review queue). */
export type WorkspaceReviewsQuery = Schemas["WorkspaceReviewsQuery"];

// Review timeline: comments interleaved with lifecycle events.
/**
 * One non-message entry in a review timeline (opened, renamed, redetected,
 * an assignment change, submitted, changes requested, approved, or reopened).
 */
export type WorkspaceReviewEvent = Schemas["WorkspaceReviewEvent"];
/** The kind of a non-message entry in a review's timeline. */
export type ReviewEventKind = Schemas["ReviewEventKind"];
/** Generic paginated response wrapper. */
export type WorkspaceReviewEventPage = Schemas["WorkspaceReviewEventPage"];
/**
 * One entry in a review's timeline: either a message or a lifecycle event,
 * tagged so a client renders them interleaved in order.
 */
export type WorkspaceReviewEntry = Schemas["WorkspaceReviewEntry"];
/** Generic paginated response wrapper. */
export type WorkspaceReviewEntryPage = Schemas["WorkspaceReviewEntryPage"];

/**
 * The lifecycle state of a review, driven by explicit reviewer decisions: a
 * review opens at `draft`; `submit` moves it to `in_review`; a reviewer can
 * request changes (`changes_requested`, from which resubmitting returns it to
 * `in_review`) or approve. An approval reaches `approved` once the workspace's
 * required number of distinct approvals is met, resting at
 * `partially_approved` in between (only reachable when two or more approvals
 * are required). Reopening an `approved` review returns it to `in_review`.
 */
export type ReviewStatus = Schemas["ReviewStatus"];

// Comments on a review.
/** Response type for a comment: one message within a review's discussion. */
export type WorkspaceComment = Schemas["WorkspaceComment"];
/** Request payload to post a comment (message) in a review. */
export type CreateWorkspaceComment = Schemas["CreateWorkspaceComment"];
/** Request payload to edit a comment's body. */
export type UpdateWorkspaceComment = Schemas["UpdateWorkspaceComment"];
