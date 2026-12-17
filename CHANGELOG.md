# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.74.0] - 2026-12-17

### Added

- `Detections.getLabels` (`GET .../detections/{id}/labels`), returning a
  `LabelCatalog` — the labels a reviewer may give a finding of the detection
  (every label the detection's policies scope, at the versions it ran, in the
  same shape as the capabilities label catalog). Answers `409` until the
  detection is analyzed

## [0.73.0] - 2026-12-17

### Added

- `Fallback` datatype: a policy's catch-all operator set (one operator per
  modality, all four required), applied to a scoped entity that no rule claimed

### Changed

- **Breaking:** a policy's catch-all is now mandatory and complete. On both
  `Policy` and `PolicyDraft`, `fallback` became a required field, and its type
  changed from `ModalityRedactions` (every modality optional) to `Fallback`
  (`text`, `image`, `audio`, and `tabular` all required). Policy drafts sent to
  `createPolicy` / `updatePolicy` must now carry a complete `fallback`.
  `ModalityRedactions` is unchanged and still carried per-rule by `LabelEntry`
  and `RuleDispatch`

## [0.72.0] - 2026-12-16

### Added

- `WorkspaceSettings.hiddenContent`: an optional workspace-level
  `HiddenContentPolicy`, the default applied to a document's hidden content
  when a detection sets no policy of its own (unset strips all hidden content)

### Changed

- A detection's `hiddenContent` policy, when absent, now falls back to the
  workspace's `hiddenContent` setting rather than defaulting to strip-all
  inline

## [0.71.0] - 2026-12-16

### Added

- Content datatypes: `ContentKind` (what a piece of content is, as one flat
  kind) and `ContentDisposition` (what a policy does with it — `strip`, `scan`,
  or `flag`)
- Certificate datatypes: `ReportRecord` (the applied report a certificate was
  read from, by `id` and `digest`), `Stripped` (per-kind stripped counts), and
  `StrippedBy` (whether the policy or the format stripped content)

### Changed

- **Breaking:** metadata was dropped as a redaction modality upstream
  (`text`, `image`, `audio`, and `tabular` remain). Removed the whole metadata
  datatype family (`MetadataEntity`, `MetadataAuditEvent`, `MetadataAuditKind`,
  `MetadataAuditLog`, `MetadataHint`, `MetadataLocation`, `MetadataModel`,
  `MetadataPattern`, `MetadataManual`, `MetadataRedacted`, `MetadataAnnotated`,
  `MetadataFused`, `MetadataIncluded`, `MetadataFlagged`, `MetadataRefined`),
  along with `MetadataReportPart`, `MetadataEntitySummary`, and
  `MetadataEntityPart`
- **Breaking:** the hidden-content model was flattened from category + class to
  a single kind. Removed `ContentCategory` and `ContentClass` (replaced by
  `ContentKind`); the `class` field on flagged parts, `StrippedItem`,
  `Stripped`, and certificate `Withheld` / `Disclosed` is now `kind`
- **Breaking:** certificates were restructured upstream. Removed the
  `DocumentCertificate` wrapper (`Certificate` now carries `report`, `stripped`,
  `context`, and `labels` directly) and the `Action` union on `Decision` (now
  `at` / `by` / `id` / `reason`)

## [0.70.0] - 2026-12-14

### Added

- `Detections.listEntities` (`GET .../detections/{id}/entities`), returning a
  `ReportSummary` — the detection's entities without their trails. For one
  entity's full trail, use `getEntity`
- `Detections.getEntity` (`GET .../detections/{id}/entities/{entityId}`),
  returning a `PartEntity` — one entity with its full audit trail
- Report/entity datatypes: `ReportSummary`, `PartSummary`, `PartEntity`,
  `EntityOrigin`, `AuditKindTag`, and the per-modality `{Text,Image,Audio,`
  `Tabular,Metadata}EntitySummary` / `…EntityPart` families
- `WorkspaceRedactionReport` (the new redaction applied-report response)

### Changed

- **Breaking:** the detection analysis/audit and redaction review endpoints
  were replaced upstream:
  - `Detections.getAnalysis` → `Detections.listEntities` (now returns
    `ReportSummary`, not `Audit`)
  - `Detections.downloadAudit` → `Detections.downloadReport`
    (`GET .../detections/{id}/report`)
  - `Redactions.getReview` → `Redactions.getReport` (now returns
    `WorkspaceRedactionReport`, not `WorkspaceRedactionReview`)
- **Breaking:** removed datatypes with no replacement upstream: `Audit`,
  `Source`, `Salt`, `Recognition`, `CustomMatcher`, `MatchOn`, `RasterMode`,
  `Dpi`, `Replay`, `CodecParams`, and `WorkspaceRedactionReview`
- `RetentionSettings` and `RetentionOverride` replaced their `auditLogs` field
  with `reports` (following the rename of audits to reports upstream)

## [0.69.0] - 2026-12-13

### Added

- `Multiplier` — a confidence multiplier (finite, non-negative, stored in whole
  millionths). It is now the type of `Calibrated.factor`, which was previously
  an inline `number`

### Changed

- **Breaking:** renamed the `AuditHash` datatype to `AuditDigest`, following the
  same rename upstream (the underlying type is unchanged — a 32-byte BLAKE3
  digest in lowercase hex). Import `AuditDigest` instead of `AuditHash`

## [0.68.0] - 2026-12-06

### Added

- `AuthCapabilities.consoleUrl` — the deployment's public web-console URL, used
  to build links someone opens in a browser (a certificate's verification page,
  an invite, the desktop sign-in page); absent when the deployment does not set
  it. Surfaced automatically by `Capabilities.getAuthCapabilities` and
  `GuestCapabilities.getAuthCapabilities`

## [0.67.0] - 2026-12-05

### Added

- `Documents.countDocumentStages` (`GET .../documents/stages`), returning a
  `WorkspaceDocumentStageCounts` — how many of a workspace's originals stand at
  each workflow stage — narrowed by the `CountWorkspaceDocumentStages` list
  filters (`formats`, `modality`, `search`)
- A `workspace` filter (`AccountNotificationsQuery`) scoping notifications to
  one workspace, on `Notifications.listNotifications`,
  `getUnreadNotificationsStatus`, and `markAllRead`
- `AccountNotification` now carries `workspaceId` and `workspaceHandle`

### Changed

- **Breaking:** removed `workspaceId` from `MemberJoinedParams`. The workspace a
  `member.joined` notification belongs to now lives on the enclosing
  `AccountNotification` (`workspaceId` / `workspaceHandle`); read it there
  instead of from `payload.data`

## [0.66.0] - 2026-12-04

### Added

- The certificate review workflow: `CertificateActivity`, `CertificateAction`,
  `CertificateApproval`, and `CertificateStatus` (`certificate.ts`).
  `WorkspaceRedactionCertificate` now carries `activity` (the file's timeline,
  oldest first), `approval`, `status`, and `issuer`; `CertificateVerification`
  now carries `approval` and `status`
- The document workflow: `DocumentStage`, `WorkspaceDocumentSummary`, and
  `WorkspaceDocumentDetection` (`document.ts`). `Documents.listDocuments` now
  accepts `kind` and `stage` filters
- `WorkspaceDetectionPolicy`: the policies a detection ran under, at the
  versions it ran, surfaced on `WorkspaceDetection` and its summary
- `CharsetItem` and `CharsetSource` on applied reports (`audit.ts`)

### Changed

- **Breaking:** removed `FileProviders`. `ConnectorCapabilities.fileServices`
  is now a `FileServiceProvider[]` (the shared provider enum from
  `connection.ts`), listing only the providers whose OAuth app the host
  configured
- **Breaking:** renamed `WorkspaceDocumentPage` to
  `WorkspaceDocumentSummaryPage`; `Documents.listDocuments` returns it, with
  workflow-aware `WorkspaceDocumentSummary` items
- `ReviewSettings` now also carries `gateDownloads` (downloads gated on an
  approved review) and `required` (every redaction needs an approved review)

## [0.65.0] - 2026-12-03

### Added

- `Certificates.verify` (`GET /certificates/{reference}`), a new service that
  verifies a redaction certificate by its public `CERT-` reference (or its bare
  eight digits) with no account, returning a `CertificateVerification`
- `Redactions.getCertificate` (`GET .../redactions/{id}/certificate`) and
  `Redactions.downloadCertificate` (`.../certificate/pdf`, streamed), returning
  a `WorkspaceRedactionCertificate` and the certificate PDF
- The certificate datatypes (`certificate.ts`): `DocumentCertificate` (the
  document-scoped certificate) and `Certificate` (the applied-report payload it
  wraps), `CertificateReference`, `CertificateVerification`,
  `WorkspaceRedactionCertificate`, `DocumentRecord`, `PolicyRecord`, `Withheld`,
  `Disclosed`, `Disclosure`, `Decision`, `Action`, `Sha256`, and `Salt`
- The `WorkspaceDetectionEdit`, `WorkspaceRedactionReview`, `Source`, `Replay`,
  `AppliedReport`, `Analyzed`, `HiddenContentPolicy`, `StrippedItem`,
  `Disposition`, `RuleDispatch`, and `MatchOn` datatypes
- `Analytics.getAnalytics` accepts an optional `from` / `to` date window that
  bounds detection health (storage totals always reflect the live files)

### Changed

- Regenerated the API schema against the current platform spec
- **Breaking:** `Redactions.getReview` now returns a `WorkspaceRedactionReview`
  (the applied report plus the accounts its decisions name, resolved) rather
  than an `Audit`
- **Breaking:** renamed the enrichment-intermediates container `ArtifactSet` →
  `Artifacts`; `Detections.getIntermediates` returns it
- **Breaking:** renamed the registered-recognizer datatype
  `RegisteredRecognizer` → `RegisteredComponent`
- **Breaking:** a `WorkspaceDetection`'s `edits` is now an array of
  `WorkspaceDetectionEdit`, one per reviewer decision with the reviewer who last
  set it, rather than a single object
- **Breaking:** removed the `Report`, `ComponentSelection`, `ComponentKeys`,
  `Suppress`, and `Category` datatypes; the detection report is now reached
  through `Audit`, and the per-modality `*Add` / `*Retag` datatypes are gone
  (both are inline variants of each `*Edit` union)

### Fixed

- `NvisyApiError` now preserves the HTTP status when an error response carries a
  non-JSON body (such as a gateway's HTML `502`); previously the body parse
  threw and the caller lost the status and `isRetryable()`

## [0.64.0] - 2026-11-29

### Added

- `Capabilities.listFormats` (`GET /capabilities/formats`), returning the file
  formats this deployment can process, with the `FormatCapabilities` and
  `SupportedFormat` datatypes
- `Detections.createDetection` accepts an optional `Idempotency-Key`; repeating
  a create with the same key returns the original detection
- `Detections.createRedaction` accepts an optional `RedactWorkspaceDetection`
  body carrying a per-request `key` for the `encrypt` / `hmac_hash` operators
  (used for the request only, never stored), with the `RedactWorkspaceDetection`
  and `RedactionKey` datatypes
- The `AuthorizeRedirect` datatype (the unified OAuth / OIDC authorize-URL
  response), `WorkspaceReviewApproval` (one assignee's approval), and the
  per-modality `TextReportPart` / `ImageReportPart` / `AudioReportPart` /
  `TabularReportPart` / `MetadataReportPart` datatypes

### Changed

- Regenerated the API schema against the current platform spec
- **Breaking:** overhauled the audit model (`datatypes/audit.ts`). The single
  `Redaction` event splits into the decision `Selected` and per-modality
  execution events (`TextRedacted`, `ImageRedacted`, …). Renamed `OperatorId` →
  `ComponentId`, `ModelEvent` → `ModelId`, `PatternEvent` → `PatternRule`,
  `Deduplication` → per-modality `*Fused`, `Conflict` / `Calibration` →
  `Resolved` / `Calibrated` (plus new `Dropped`), and `*Refinement` →
  `*Refined`. Added the per-modality `*Annotated` / `*Fused` / `*Included` /
  `*Flagged` events, a full `Metadata` modality family, and the
  `HiddenContent` / `HiddenContentKind` / `HiddenContentEdits` / `HiddenChoice`
  / `RemoveAll` datatypes
- **Breaking:** `Detections.getArtifacts` is replaced by
  `Detections.listDetectionTrees` (`GET .../detections/trees`), returning a
  `DetectionTreePage`; the per-detection artifacts endpoint is gone
- **Breaking:** `WorkspaceAnalytics` drops the usage dimension (detection
  health and storage only). Removed `WorkspaceUsageAnalytics`, `ModelUsage`,
  `WorkspaceModelUsageEntry`, `Usage`, `Outcome`, `ErrorKind`, `Units`,
  `Meter`, and `TokenCounts`
- **Breaking:** a document context's languages are now a bare `LanguageTag[]`;
  removed `LanguageClaim`, `LanguageClaims`, and `LanguageSource`
- **Breaking:** OIDC and OAuth authorization starts now return a single
  `AuthorizeRedirect`. `Account.linkIdentity` / `Account.reauth`,
  `GuestAuth.startOidcSignIn`, and `Connections.startFileServiceOAuth` return
  it in place of the removed `OidcStartResponse` / `OAuthStartResponse`
- **Breaking:** `Reviews.approveReview` now requires an `ApproveWorkspaceReview`
  body with the `redactionId` being endorsed (the review approves once a quorum
  names the same redaction); its `redactionId` is no longer optional. A
  `WorkspaceReview` now carries `author`, `documentId`, and `approvals[]`
- **Breaking:** removed `Reviews.linkDetection` — the review-to-detection link
  endpoint is gone
- **Breaking:** `listDetections` now returns a `WorkspaceDetectionSummaryPage`
  of `WorkspaceDetectionSummary` items rather than full `WorkspaceDetection`
  records; fetch an individual detection with `getDetection` for the full
  fields and reviewer edits
- **Breaking:** `getDocument` and `updateDocument` now return
  `WorkspaceDocumentDetails` (was `WorkspaceDocument`)
- **Breaking:** `Retention` dropped its `fixed` mode; the `persistent` mode now
  carries the `days` field (so retention is `ephemeral`, or `persistent` with
  `days`, where `days` is 1 to `MAX_RETENTION_DAYS`). `fixed` + `days` callers
  move to `persistent` + `days`; a former `days: 0` must pick a supported
  duration (1+) or use `ephemeral`
- **Breaking:** renamed redaction operator kinds — text `erase` → `remove`,
  audio `erase` → `remove` and `silence` → `cover`, image `erase` → `cover`;
  the image `blackbox` kind was removed
- **Breaking:** a detection can now be started from a bare label list.
  `CreateWorkspaceDetection` is a `source`-discriminated union — `"policies"`
  with `policyIds`, or `"labels"` with built-in `labels` (minted as a derived
  policy) — so ad-hoc label redaction runs through `createDetection` instead of
  first authoring a policy
- **Breaking:** object-store credential shapes changed. `AzureCredentials`
  replaces the inline `accessKey` / `sasToken` fields with a tagged `auth`
  (`AzureAuth`, an `accessKey` or `sasToken` variant); `GcsCredentials`
  replaces `serviceAccountPath` / `serviceAccountKeyJson` with a single
  `serviceAccountKey`
- **Breaking:** `TabularLocation` replaces its `start_offset` / `end_offset`
  fields with a single optional `span` (a byte range within the cell)

### Fixed

- `Detections.createDetection` documents the `source` discriminator
  (`"policies"` with `policyIds`, or `"labels"` with built-in `labels`); the
  earlier doc comment described only the `policyIds` shape

## [0.63.0] - 2026-10-24

### Removed

- **Breaking:** the pipeline resource. Removed the `Pipelines` service and the
  `Nvisy.pipelines` getter, along with the datatypes `WorkspacePipeline`,
  `CreateWorkspacePipeline`, `UpdateWorkspacePipeline`, `PipelineDefinition`,
  `PipelineStatus`, `PipelineTriggerType`, `WorkspacePipelineSummary`,
  `WorkspacePipelineSummaryPage`, and `WorkspacePipelineFilter`
- **Breaking:** `Detections.listPipelineDetections` and
  `Detections.createAdhocDetection`, plus the `CreateAdhocWorkspaceDetection`
  and `WorkspacePipelineDetectionsQuery` datatypes
- The `PipelineActivityParams` datatype

### Changed

- Regenerated the API schema against the current platform spec
- **Breaking:** `Detections.createDetection` now posts to
  `/workspaces/{id}/detections` and takes `(workspaceId, detection)`;
  `CreateWorkspaceDetection` carries `documentId`, `policyIds`, and optional
  `scope` / `retentionOverride` (the former ad-hoc shape, now the only way to
  start a detection)
- `WorkspaceDetectionsQuery` filters by `policyId` instead of `pipelineId`
- Activity and notification event names drop the `pipeline.` prefix
  (`detection.*`, `redaction.*`); `RetentionOverride` is now a detection's
  per-scope retention override

### Documentation

- Updated the `sdk-client` example to start a detection via
  `Detections.createDetection` instead of the removed pipeline/run workflow

## [0.62.0] - 2026-10-24

### Changed

- Regenerated the API schema against the current platform spec
- **Breaking:** redesigned the review lifecycle around explicit approval.
  `ReviewStatus` is now `draft | in_review | changes_requested |
  partially_approved | approved` (was `needs_review | in_review | resolved`),
  driven by reviewer decisions rather than by assignment
- **Breaking:** `Reviews.verifyReview` is replaced by `Reviews.submitReview`
  (`POST .../submit`); added `Reviews.requestChanges` (`POST
  .../request-changes`) and `Reviews.approveReview` (`POST .../approve`, with
  an optional approved `redactionId`)
- **Breaking:** removed `Reviews.linkRedaction` — the review-to-redaction link
  endpoint is gone; the approved redaction is recorded via `approveReview`
  instead
- **Breaking:** split reviewer edits out of the redact call. The datatype
  `RedactWorkspaceDetection` is renamed `EditWorkspaceDetection`, reviewer
  edits are set via the new `Detections.editDetection` (`PATCH
  /detections/{id}`) with a required `editSetRev` for optimistic concurrency,
  and `Detections.createRedaction` no longer takes a body (it applies the
  detection's stored analysis with its accumulated edits layered on)
- **Breaking:** `Policies.promotePolicy` (`POST /policies/{id}/promote`)
  requires a `displayName` (1-255 characters), which replaces the policy's
  generated hash name
- The review response fields `detectionId` and `redactionId` are now typed as
  the opaque `DetectionId` / `RedactionId` instead of bare uuid strings

### Added

- Service methods `Reviews.submitReview`, `Reviews.requestChanges`,
  `Reviews.approveReview`, `Detections.editDetection`, and
  `Policies.promotePolicy`
- Datatypes `ApproveWorkspaceReview`, `EditWorkspaceDetection`,
  `PromoteWorkspacePolicy`, and `ReviewSettings` (the `WorkspaceSettings.review`
  approval policy: `authorCanApprove`, `minApprovals`)

### Internal

- Raised the Biome `files.maxSize` to 4 MiB so the formatter processes the
  generated schema, which has grown past Biome's default 1 MiB cap (it was
  being silently skipped, leaving the generator's space indentation)

## [0.61.0] - 2026-10-23

### Changed

- Regenerated the API schema against the current platform spec
- **Breaking:** `ConnectorCapabilities.inference` is now an
  `InferenceCapabilities` object (`{ available, ollama }`) instead of a bare
  `boolean`. `available` reports whether inference connections can be created
  (always `true`); `ollama` reports whether a local Ollama backend can be used
  — `true` only on a self-hosted deployment whose endpoint policy admits a
  loopback URL, `false` on cloud
- The `detectionId` / `redactionId` path and query params are now typed as the
  opaque `DetectionId` / `RedactionId` aliases instead of bare uuid strings
  (no runtime shape change; both aliases were already exported)

### Added

- Datatype `InferenceCapabilities`, re-exported from `datatypes/capabilities`
  alongside the sibling `FileProviders`

### Documentation

- Refined schema descriptions for `ReviewStatus` (its lifecycle is driven by
  assignment and explicit sign-off, not derived from linked artifacts),
  `PipelineDefinition` (clarified as the API wire shape vs. the persisted
  domain type), and the connectors-list endpoint

## [0.60.0] - 2026-10-23

### Changed

- Regenerated the API schema against the restructured platform handlers
- **Breaking:** the text-location model is now a discriminated union
  `TextLocation = Detected | Marked` instead of the former
  `{ span?, anchors? }`. `Detected` is a pipeline-found location (always a
  decoded `span`, as `inline` / `source` with refs / `rendered` with page
  rects); `Marked` is a reviewer selection with no decoded span. The audit
  datatypes `TextCoord`, `DecodedSpan`, `SourceSpan`, and `TextAnchor` are
  removed; `Detected`, `Marked`, and `UnitBoundingBox` are added

### Added

- Datatype `ReviewEventKind` (the discriminant on `WorkspaceReviewEvent.kind`),
  previously reachable but not re-exported

### Documentation

- Every re-exported datatype alias now carries a JSDoc comment sourced from the
  schema description, so the types document themselves on hover (the generated
  schema's descriptions do not forward through a bare `type X = Schemas["Y"]`
  alias)

### Internal

- Renamed `LICENSE.txt` to the conventional extensionless `LICENSE`
- Tidied the datatype re-export grouping (consistent section headers and order)

## [0.59.0] - 2026-10-22

### Changed

- Regenerated the API schema against the restructured platform handlers
- **Breaking:** audit geometry datatypes renamed to their f64 variants —
  `BoundingBox`, `Point`, and `Polygon` now alias `BoundingBoxF64`,
  `PointF64`, and `PolygonF64`
- **Breaking:** removed audit datatypes `Dimensions`, `TextData`, `ImageData`,
  and `AudioData` — the `data` field was dropped from the per-modality `*Hint`
  schemas, so these types no longer exist in the spec
- **Breaking:** scope language datatypes restructured — `Language` →
  `LanguageClaim`, `Languages` → `LanguageClaims` (`LanguageClaim[]`),
  `LanguageProvenance` → `LanguageSource` (now also carries the detection
  confidence), and `LanguageSpan` → `RangeOfUint` (a byte-offset range); the
  claims now hang off `DocumentContext` rather than `ScopeMetadata`
- **Breaking:** artifact OCR layout flattened — `LayoutBlock` and `LayoutWord`
  are replaced by a single `LayoutRegion`
- **Breaking:** removed analytics datatypes `UsageReport` (an `Audit` now
  carries a bare `Usage[]`) and `RecognizerId` (gone from the spec)

### Added

- Analytics datatypes `Outcome`, `ErrorKind`, `Units`, and `Meter`, newly
  reachable through the meter-based per-call `Usage` model

## [0.58.0] - 2026-09-20

### Changed

- Regenerated the API schema against the updated platform handlers
- **Breaking:** the generate-invite-code response (`WorkspaceInviteCode`) now
  carries the full invite alongside the raw code — `inviteId`, `inviteStatus`,
  `invitedRole`, `inviteeEmail`, `respondedAt`, `createdAt`, `updatedAt` (the
  former bare `role` field is replaced by `invitedRole`) — so a client can
  correlate a code to its listing row. `invites.generateInviteCode(...)` is
  unchanged for callers (same signature and return type name)

## [0.57.0] - 2026-09-20

### Added

- `redactions.listRedactions(workspaceId, query?)` lists all redactions in a
  workspace (`WorkspaceRedactionResultPage`; filter by `detectionId` /
  `documentId` via `WorkspaceRedactionsQuery`)
- Audit datatypes `ComponentSelection` (the recognizer components selected to
  run) and `ExifPolicy` (`strip` / `strip_sensitive` / `retain`, the EXIF
  handling a codec resolved to)

### Changed

- Regenerated the API schema against the updated platform handlers
- **Breaking:** the workspace detections list moved from
  `/workspaces/{id}/pipelines/detections` to `/workspaces/{id}/detections`.
  `detections.listDetections(...)` is unchanged for callers (same signature and
  return type); only the underlying route changed

## [0.56.0] - 2026-09-17

### Added

- Review discussion and lifecycle on the `reviews` service: `updateReview`
  (rename), `deleteReview`, `addComment`, `updateComment`, `deleteComment`, and
  `getEvents` (a review's lifecycle events). Comment and entry datatypes
  (`WorkspaceComment`, `CreateWorkspaceComment`, `UpdateWorkspaceComment`,
  `WorkspaceReviewEntry`, `WorkspaceReviewEntryPage`, `RenameWorkspaceReview`)

### Changed

- Regenerated the API schema against the updated platform handlers
- **Breaking:** `reviews.getTimeline()` now returns a `WorkspaceReviewEntryPage`
  (comments interleaved with lifecycle events) rather than an event page; a
  review's events alone are available via `reviews.getEvents()`

### Removed

- **Breaking:** the standalone `threads` service and its datatypes
  (`WorkspaceThread*`, `OpenWorkspaceThread`, `RenameWorkspaceThread`,
  `ThreadEventKind`, and the thread activity payloads) — discussion is now
  scoped to reviews via the comment methods above

## [0.55.0] - 2026-09-15

### Changed

- **Breaking:** the authenticated `Nvisy` client now authenticates explicitly
  with either `apiToken` or `session: true` (mutually exclusive at the type
  level). `session: true` uses the browser cookie session established by the
  guest client's login / signup and sends credentialed requests automatically
  (`credentials: "include"`). This restores driving the full authenticated API
  from a browser session, which the 0.54.0 apiToken-required change had removed
- **Breaking:** the client config types are renamed for consistency:
  `ClientConfig` / `NvisyConfig` → `NvisyOptions` (the authenticated client) and
  `NvisyGuestOptions` (the guest client, transport-only). The `GuestConfig` alias
  is removed — `NvisyGuest` takes `NvisyGuestOptions`

## [0.54.0] - 2026-09-15

### Added

- `NvisyGuest`, a dedicated pre-auth client exported from `@nvisy/sdk/guest`,
  for the endpoints that work without an API token: `guest.auth`
  (`loginAccount`, `signupAccount`, `startOidcSignIn`), `guest.capabilities`
  (`getAuthCapabilities`), and `guest.health` (`checkHealth`, `checkLiveness`,
  `checkReadiness`). This fixes the auth capabilities and health probes being
  reachable only through the authenticated client
- `reviews.unassignReviewer(workspaceId, reviewId, accountId)` removes a
  reviewer from a review

### Changed

- Regenerated the API schema against the updated platform handlers
- **Breaking:** review assignment is now a path-addressed subcollection.
  `reviews.assignReview(ws, reviewId, body)` is replaced by
  `reviews.assignReviewer(ws, reviewId, accountId)`; the `AssignWorkspaceReview`
  datatype is removed
- **Breaking:** the `Nvisy` client again requires an `apiToken`. Pre-auth flows
  (login / signup / OIDC start, auth capabilities, health) moved to `NvisyGuest`.
  Sign-in methods (`loginAccount`, `signupAccount`, `startOidcSignIn`) are no
  longer on `nvisy.auth`; `nvisy.auth` now covers `logoutAccount` and
  `mintDesktopToken`

### Removed

- **Breaking:** the `@nvisy/sdk/standalone` entry and its free functions
  (`login`, `signup`, `startOidcSignIn`, `getAuthCapabilities`, `checkHealth`).
  Use `NvisyGuest` from `@nvisy/sdk/guest` instead

## [0.53.0] - 2026-09-15

### Added

- `nvisy.reviews` service for document reviews as a first-class resource:
  `listForDocument`, `createForDocument`, `listReviews`, `getReview`,
  `assignReview`, `verifyReview`, `reopenReview`, `getTimeline`, `linkDetection`,
  and `linkRedaction`, with the review datatypes (`WorkspaceReview`,
  `CreateWorkspaceReview`, `WorkspaceReviewPage`, `WorkspaceReviewEvent`,
  `WorkspaceReviewEventPage`, `WorkspaceReviewsQuery`)

### Changed

- Regenerated the API schema against the updated platform handlers
- **Breaking:** document review moved from the documents service to the new
  reviews service. `documents.assignReview` / `documents.verifyReview` are
  removed; use `reviews.assignReview` / `reviews.verifyReview` (which now act on
  a review id, via `reviews.createForDocument` first). The `AssignWorkspaceReview`
  and `ReviewStatus` datatypes moved from the document datatypes to the review
  datatypes (same names, same import path via the package root)

## [0.52.0] - 2026-09-14

### Added

- `status.checkLiveness()` (`GET /health/live`) — a liveness probe that resolves
  when the process is running; returns the raw `Response`
- `status.checkReadiness()` (`GET /health/ready`) — a readiness probe reporting
  the server and its dependencies (`Health`; 200 healthy/degraded, 503 unhealthy)

### Changed

- Regenerated the API schema against the updated platform handlers
- **Breaking:** endpoint paths no longer have a trailing slash (e.g.
  `/workspaces/{workspaceId}/documents`, `/account`). This is transparent to
  callers using the service methods
- **Breaking:** `checkHealth()` (both the client `status` service and the
  standalone `checkHealth`) no longer takes a version segment — the health route
  is `/health`. The `version` option on `HealthConfig` is removed

### Removed

- **Breaking:** `ErrorResponse` no longer carries `resource`; `NvisyApiError`
  drops its `resource` property accordingly

## [0.51.0] - 2026-09-13

A platform-wide rename and restructure. Nearly every exported type and several
service names changed; the `File` resource is now `Document`. Callers should
expect to update most imports and several method names — see below.

### Added

- `nvisy.threads` service for review discussion: threads and their comments
  (`listThreads`, `openThread`, `getThread`, `renameThread`, `closeThread`,
  `reopenThread`, `getTimeline`, `addComment`, `updateComment`, `deleteComment`),
  with thread/comment datatypes (`WorkspaceThread`, `WorkspaceThreadPage`,
  `WorkspaceThreadEntry`, `WorkspaceThreadEvent`, `WorkspaceThreadsQuery`,
  `OpenWorkspaceThread`, `RenameWorkspaceThread`, `ThreadEventKind`,
  `WorkspaceComment`, `CreateWorkspaceComment`, `UpdateWorkspaceComment`)
- Document review on the documents service: `assignReview` and `verifyReview`
  (`AssignWorkspaceReview`, `ReviewStatus`), plus the `ReviewAssignedParams` /
  `CommentMentionedParams` notification payloads
- `capabilities.getAuthCapabilities()` (`AuthCapabilities`) alongside the
  labels / recognizers / connectors capability reads
- `detections.createAdhocDetection()` (`CreateAdhocWorkspaceDetection`)
- Per-modality metadata datatypes (`AudioMetadata`, `ImageMetadata`,
  `TabularMetadata`, `TextMetadata`, `MetadataEvent`, `Recognition`); the
  `metadata` value on `ModalityToken`; and `PolicyKind`

### Changed

- Regenerated the API schema against the updated platform handlers
- **Breaking:** the `File` resource is now `Document`. The `files` service is
  `documents` (`nvisy.documents`); its endpoints moved from
  `/workspaces/{workspaceId}/files/…` to `/workspaces/{workspaceId}/documents/…`;
  methods are
  renamed (`uploadFiles` → `uploadDocuments`, `listFiles` → `listDocuments`,
  `getFile` → `getDocument`, `downloadFile` → `downloadDocument`, `updateFile` →
  `updateDocument`, `deleteFile` → `deleteDocument`, `deleteFiles` →
  `deleteDocuments`); the bulk-delete body is `{ documentIds }`; and the
  datatypes are renamed (`File` → `WorkspaceDocument`, `FileKind` →
  `DocumentKind`, etc.)
- **Breaking:** most workspace resource datatypes gained a `Workspace` prefix
  (e.g. `Connection` → `WorkspaceConnection`, `Detection` → `WorkspaceDetection`,
  `Invite` → `WorkspaceInvite`, `Pipeline` → `WorkspacePipeline`, `Policy` →
  `WorkspacePolicy`, `Provider` → `WorkspaceProvider`, `Webhook` →
  `WorkspaceWebhook`, `Member` → `WorkspaceMember`, and their `Create*` /
  `Update*` / `*Page` / `*Query` variants); account-scoped types gained an
  `Account` prefix (`ApiToken` → `AccountApiToken`, `Notification` →
  `AccountNotification`, `DesktopToken` → `AccountDesktopToken`). Service class
  and method names keep their short form
- **Breaking:** the `catalog` service is now `capabilities` (`nvisy.capabilities`),
  reading from `/capabilities/*`; `ConnectorCatalog` → `ConnectorCapabilities`
- **Breaking:** the `SortOrder` enum (`asc` / `desc`) is now `Direction`
  (`ascending` / `descending`)
- **Breaking:** path parameters are now ids rather than slugs/usernames, and
  the corresponding method arguments are renamed to match: `workspaceSlug` →
  `workspaceId`, the account/member `username` → `accountId`, `pipelineSlug` →
  `pipelineId`, `policySlug` → `policyId`

### Removed

- **Breaking:** the `chat` service and its datatypes (`ChatSession`,
  `ChatMessage`, `ChatRole`, `ChatToken`, `SendChatMessage`, `CreateChatSession`)
- **Breaking:** the `assignments` service and its datatypes (added in 0.50.0) —
  superseded by document review on the documents service

## [0.50.0] - 2026-09-11

### Added

- `nvisy.assignments` service for assigning files to reviewers and tracking
  review status (`assigned` / `in_review` / `done`): `listFileAssignments`,
  `createAssignment`, `listAssignments`, `updateAssignment`, `deleteAssignment`
- Assignment datatypes (`Assignment`, `CreateAssignment`, `UpdateAssignment`,
  `AssignmentPage`, `AssignmentStatus`, `WorkspaceAssignmentsQuery`) and the
  `FileAssignedParams` / `FileUnassignedParams` notification payloads

### Changed

- Regenerated the API schema against the updated platform handlers

### Removed

- **Breaking:** `ErrorResponse` no longer carries `suggestion` or `validation`,
  and the `ValidationErrorDetail` datatype is removed. `NvisyApiError` drops its
  `suggestion` and `validation` properties accordingly
- **Breaking:** the `MemberInvitedParams` notification-payload datatype

## [0.49.0] - 2026-09-09

### Added

- `nvisy.providers` service for a workspace's inference providers (the LLM / NER
  services the platform calls): `listProviders`, `createProvider`, `getProvider`,
  `updateProvider`, `deleteProvider`, and `verifyProvider`
- Provider datatypes (`Provider`, `CreateProvider`, `UpdateProvider`,
  `ProviderPage`, `ProvidersQuery`, `ProviderId`, `ProviderConfig`,
  `InferenceConfig`), the `ConnectionType` datatype, and a `resource` field on
  the picker-token request (`PickerTokenRequest`)

### Changed

- Regenerated the API schema against the updated platform handlers
- **Breaking:** the file-service provider enum was renamed from `Provider` to
  `FileServiceProvider`; `Provider` now names the inference-provider resource.
  `connections.startFileServiceOAuth(...)` takes a `FileServiceProvider`
- **Breaking:** `ProviderType` is now the inference model type (`llm` / `ner`),
  renamed from the former connection-category values
- **Breaking:** the `SyncTriggerType` value `manual` was renamed to `on_demand`,
  and `webhook` was removed
- `connections.getPickerToken(...)` accepts an optional `PickerTokenRequest`
  (a picker `resource`); the request body is otherwise empty

## [0.48.0] - 2026-09-08

### Added

- `auth.mintDesktopToken(request)` mints a long-lived native-app token from an
  active browser session for a desktop app, delivered via a deep-link
  `redirectUri` (`DesktopTokenRequest` / `DesktopToken`)

### Changed

- Regenerated the API schema against the updated platform handlers
- **Breaking:** the `ApiTokenType` value `cli` was renamed to `app`

## [0.47.0] - 2026-09-08

### Added

- The `Nvisy` client supports cookie-based browser sessions: `apiToken` is now
  optional, and a new `credentials` option (e.g. `"include"`) is forwarded to
  `fetch` so the session cookies set by `login` / `signup` are sent. With no
  `apiToken`, no `Authorization` header is sent

### Changed

- Regenerated the API schema against the updated platform handlers
- **Breaking:** `auth.loginAccount()` / `auth.signupAccount()` and the standalone
  `login` / `signup` now return `void`. Login and signup start a browser session
  (they set HttpOnly session and CSRF cookies) instead of returning a token.
  Programmatic clients should create an API token (via the api-tokens endpoint)
  and pass it as `apiToken`

### Removed

- **Breaking:** the `AuthToken` datatype — login and signup no longer return a
  token body

## [0.46.0] - 2026-09-08

### Added

- Account sign-in management on the account service: `listIdentities()`
  (`AccountIdentities` / `AccountIdentity`), `setPassword(request)`
  (`SetPassword`), `removePassword()`, `linkIdentity(provider, query?)`,
  `unlinkIdentity(provider)`, and `reauth(provider, query?)` — the OIDC step-up
  that mints the proof required to set a first password or link a provider
- OpenID Connect sign-in: `auth.startOidcSignIn(provider, query?)` and the
  standalone `startOidcSignIn(provider, query?, config?)` (usable without a
  client), both returning the provider authorize URL (`OidcStartResponse`)
- `connections.getPickerToken(workspaceSlug, connectionId)` mints a short-lived
  provider access token for a browser file picker (`PickerToken`)
- Identity datatypes (`AccountIdentities`, `AccountIdentity`, `IdentityProvider`,
  `SetPassword`, `OidcStartResponse`), `PickerToken`, and `CustomMatcher` — a
  caller-defined matcher now allowed on `PolicyDefinition` / `PolicyDraft`

### Changed

- Regenerated the API schema against the updated platform handlers

### Removed

- **Breaking:** the `PasswordChange` datatype — password changes moved from
  `UpdateAccount` to the dedicated `account.setPassword()` (`SetPassword`)

### Internal

- The coverage audit now scans `src/standalone` (was a stale `src/auth`), so the
  standalone auth functions are covered by the operation gate

## [0.45.0] - 2026-09-07

### Added

- `connections.importFiles(workspaceSlug, connectionId, request)` imports the
  files a user selected in a file-service provider's picker (`ImportFiles` /
  `PickedFile`); already-imported files are skipped. Returns the created
  `ConnectionSync`
- `connections.exportFiles(workspaceSlug, connectionId, request)` exports
  workspace files to a file-service connection, each written as a new provider
  file (`ExportFiles`). Returns the created `ConnectionSync`
- LLM provider config datatypes `AuthenticatedProvider` (API-key providers:
  OpenAI, Anthropic) and `UnauthenticatedProvider` (base-URL providers), and an
  `ollama` variant on `LlmConfig`

### Changed

- Regenerated the API schema against the updated platform handlers
- **Breaking:** `syncs.startSync(workspaceSlug, connectionId)` no longer takes a
  request body — an object-store sync now runs the connection's configured
  direction. File-service connections use `connections.importFiles` /
  `connections.exportFiles` instead

### Removed

- **Breaking:** the `SyncConnection` datatype — the generic sync request was
  split into the picker import and per-connection export flows above
- **Breaking:** the `AnthropicCredentials` and `OpenAiCredentials` datatypes —
  the LLM connection config now composes `AuthenticatedProvider` and
  `UnauthenticatedProvider`

## [0.44.0] - 2026-09-07

### Added

- `connections.startFileServiceOAuth(workspaceSlug, provider, request)` begins
  the OAuth flow to connect a cloud file-service provider (Google Drive,
  Dropbox, OneDrive, Box) and returns the provider `authorizeUrl` to send the
  user to (`OAuthStartResponse`); the request is a `StartFileServiceOAuth`
- `catalog.listConnectors()` returns which connector families and providers the
  deployment can create (`ConnectorCatalog`) — a file-service provider is
  offered only when its OAuth app is configured on the server, while
  object-store and inference connections are always available
- File-service connection datatypes (`Provider`, `FileServiceConfig`,
  `OAuthTokens`, `StartFileServiceOAuth`, `OAuthStartResponse`) and connector
  catalog datatypes (`ConnectorCatalog`, `FileProviders`)

### Changed

- Regenerated the API schema against the updated platform handlers. A
  `file_service` value was added to `ProviderType` for the new cloud
  file-service connections
- **Breaking:** the `WorkspaceRole` values `member` and `guest` were renamed to
  `editor` and `reviewer`. The type flows through member data, role updates,
  invites, invite codes, and role filters; callers matching on the old string
  values must update them
- **Breaking:** the minimum supported Node.js version is now 24 (was 20)

## [0.43.0] - 2026-09-04

### Added

- Text-location coordinate datatypes (`TextCoord`, `DecodedSpan`, `SourceSpan`)

### Changed

- Regenerated the API schema against the updated platform handlers
- **Breaking:** `TextLocation` now carries its position in a `coord` field — a
  tagged `TextCoord` union that is either a `decoded` byte range (`DecodedSpan`,
  with the optional raw `source` it decodes from) or a `source`-only reference
  (`SourceSpan`, for content with no decoded range, such as a reviewer selecting
  rendered text). The former top-level `range` and `source` fields moved into
  the `decoded` variant; `page` stays alongside `coord`

## [0.42.0] - 2026-09-03

### Changed

- Regenerated the API schema against the updated platform handlers
- **Breaking:** the `parts` field on `ArtifactSet` and `Report` changed from a
  part-id-keyed object map to a tagged array (`{ id, modality, artifact }[]`),
  each entry carrying its own `id`
- **Breaking:** the `part` field on the per-modality `*Add` audit-event
  datatypes is now `string[]` (an added entity may span multiple container
  parts). `SourceRef.part` stays a single `string`

## [0.41.0] - 2026-09-02

### Added

- `detections.getIntermediates(workspaceSlug, detectionId)` returns a
  detection's enrichment intermediates (`ArtifactSet`) — an image's OCR layout,
  an audio clip's transcript, or tokenized text — so a client can search the
  extracted content and add missed entities (a detection whose analysis ran no
  enricher has none and 404s)
- Intermediates datatypes (`ArtifactSet`, `Layout`, `LayoutBlock`, `LayoutWord`,
  `Transcription`, `TranscriptSegment`, `TranscriptWord`, `Tokens`, `Token`)
- An `intermediates` retention scope on `RetentionSettings` and
  `RetentionOverride`

### Changed

- Regenerated the API schema against the updated platform handlers

## [0.40.0] - 2026-08-31

### Added

- `FileHash` datatype (a SHA-256 content hash, 64-char hex). Files now carry an
  optional `hash`, and `files.listFiles()` accepts it as a filter to find files
  by content hash

### Changed

- Regenerated the API schema against the updated platform handlers

## [0.39.0] - 2026-08-30

### Added

- `files.deleteFiles(workspaceSlug, fileIds)` deletes several files in one call
  and returns the `deleted` and `skipped` ids (`DeletedFiles`); the request
  shape is `DeleteFiles`

### Changed

- Regenerated the API schema against the updated platform handlers
- **Breaking:** renamed the `OcrPolicy` datatype to `RasterPolicy`, matching the
  renamed `WorkspaceSettings` raster policy

## [0.38.0] - 2026-08-29

### Added

- `checkHealth()` — a standalone health check that needs neither an API token
  nor a `Nvisy` client, for use as a pre-auth liveness probe. The health
  endpoint is public (unauthenticated returns a cached status, authenticated a
  real-time one), and a degraded `503` is returned as a `Health` value rather
  than thrown. Exported from `@nvisy/sdk/standalone` with its `HealthConfig`

### Changed

- **Breaking:** the standalone `login` / `signup` functions moved from
  `@nvisy/sdk/auth` to `@nvisy/sdk/standalone`, now sharing one module with
  `checkHealth`:

  ```diff
  - import { login, signup } from "@nvisy/sdk/auth";
  + import { login, signup } from "@nvisy/sdk/standalone";
  ```

  `AuthConfig` is re-exported from the same subpath; behavior is unchanged.

## [0.37.0] - 2026-08-27

### Changed

- Regenerated the API schema against the updated platform handlers. The
  per-modality `*Add` audit-event datatypes (`TextAdd`, `ImageAdd`, `AudioAdd`,
  `TabularAdd`) now carry an optional `part` (the container-part id for a
  multi-file document)

## [0.36.0] - 2026-08-27

### Changed

- Regenerated the API schema against the updated platform handlers. The
  detection time-series endpoint moved from `/analytics/runs/timeseries/` to
  `/analytics/detections/timeseries/`, finishing the run-to-detection rename;
  `analytics.getDetectionTimeSeries()` is unchanged for callers

## [0.35.0] - 2026-08-26

The platform renamed the core "pipeline run" concept to "detection" and made
redaction an independent resource. This release renames the SDK to match.

### Added

- `nvisy.detections` service (replaces `nvisy.runs`): `listDetections`,
  `listPipelineDetections`, `createDetection`, `getDetection`, `getAnalysis`
  (the audit), `downloadAudit`, `events` / `streamEvents` (SSE), plus
  `listRedactions` and `createRedaction`
- `nvisy.redactions` service, parallel to detections: `getReview`
- Detection datatypes (`Detection`, `CreateDetection`, `DetectionPage`,
  `DetectionStatus`, `DetectionId`, `DetectionMetadata`, `DetectionStatusEvent`,
  `PipelineDetectionsQuery`) and redaction datatypes (`RedactDetection`,
  `RedactionId`, `RedactionResult`, `RedactionResultPage`)

### Changed

- Regenerated the API schema against the updated platform handlers
- **Breaking:** `nvisy.runs` is renamed to `nvisy.detections`; its methods are
  renamed accordingly (`createRun` → `createDetection`, `getRun` →
  `getDetection`, `getDetections` → `getAnalysis`, `redact` →
  `createRedaction`, `listRuns` / `listPipelineRuns` → `listDetections` /
  `listPipelineDetections`)
- **Breaking:** `analytics.getRunTimeSeries()` is renamed to
  `analytics.getDetectionTimeSeries()`
- **Breaking:** the run analytics, notification-payload, and activity datatypes
  are renamed to their detection/redaction equivalents (`RunAnalytics` →
  `DetectionAnalytics`, `RunTimeSeries` → `DetectionTimeSeries`,
  `PipelineRun*Params` → `Detection*Params` / `Redaction*Params`, etc.)

### Removed

- **Breaking:** the `PipelineRun*` / `Run*` datatypes (`PipelineRun`,
  `CreatePipelineRun`, `PipelineRunPage`, `PipelineRunStatus`,
  `PipelineRunsQuery`, `RunId`, `RunMetadata`, `RunStatusEvent`), and the
  per-modality `*Redact` audit-event datatypes (`TextRedact`, `ImageRedact`,
  `AudioRedact`, `TabularRedact`) — the platform no longer exposes them

## [0.34.0] - 2026-08-18

### Added

- The redesigned detection-result model reachable from `Audit`: the document
  container (`DocumentContext`, `CodecParams`, `Report`), reviewer edits
  (`EditSet`), the redaction decision (`Redaction`, `Selection`, `Suppress`,
  `ManualIntent`), attribution rationales (`CitedAttribution`,
  `FreeformAttribution`), reconciliation events (`Conflict`, `Contested`,
  `Deduplication`, `Calibration`), and the per-modality event kinds for text,
  image, audio, and tabular content (`*Model`, `*Pattern`, `*Manual`, `*Edit`,
  `*Add`, `*Redact`, `*Refinement`, `*Retag`)

### Changed

- Regenerated the API schema against the updated platform handlers
- The default user-agent version is now injected from `package.json` at build
  time, so it always matches the published version (previously a hand-maintained
  constant that had drifted)
- **Breaking:** the `Audit` datatype is now exported from the audit module
  (unchanged import path via the package root and `@nvisy/sdk/datatypes`)
- **Breaking:** the activity feed's query datatypes are renamed —
  `ActivityListQuery` → `ActivityFilterQuery` and `ActivityExportQuery` →
  `ActivityExportOptions` — now composed with the date window and pagination by
  `listActivities()` / `exportActivities()`

### Removed

- **Breaking:** detection-model datatypes the platform no longer exposes:
  `EntityGroup`, `AuditContext`, `AttributionKind`, `Review`, the per-modality
  `*EntityRecord` types (`TextEntityRecord`, `ImageEntityRecord`,
  `AudioEntityRecord`, `TabularEntityRecord`), and `ScopeParams`

## [0.33.0] - 2026-08-18

### Added

- `ActivityListQuery` and `ActivityType` datatypes. `activities.listActivities()`
  now accepts the feed's filters (`type`, `actor`, `from`, `to`) alongside
  pagination (`limit`, `after`, `includeCount`); `type` is an `ActivityType[]`
  and is also usable on `activities.exportActivities()`

### Changed

- Regenerated the API schema against the updated platform handlers
- **Breaking:** `activities.listActivities()` now takes an `ActivityListQuery`
  (filters + pagination) rather than a plain cursor-pagination object

### Removed

- **Breaking:** the `SystemAnnouncementParams` and `SystemReportParams`
  notification-payload datatypes; the platform no longer emits the
  `system:announcement` / `system:report` notification variants

## [0.32.0] - 2026-08-18

### Added

- `chat` service for the workspace assistant: `listSessions`, `createSession`,
  `deleteSession`, `listMessages`, `streamMessage` (streams the reply as typed
  `ChatToken` deltas over SSE), and `sendMessage` for the raw response
- `analytics` service: `getAnalytics` (`WorkspaceAnalytics`) and
  `getRunTimeSeries` (`RunTimeSeries`)
- `activities.exportActivities()` to export the activity log over a date window
  as a downloadable file
- Chat datatypes (`ChatSession`, `ChatSessionPage`, `CreateChatSession`,
  `ChatMessage`, `ChatRole`, `SendChatMessage`, `ChatToken`), analytics
  datatypes (`WorkspaceAnalytics`, `StorageAnalytics`, `RunAnalytics`,
  `UsageAnalytics`, `RunTimeSeries`, and their entries plus `Usage`,
  `UsageReport`, `TokenCounts`, `ModelUsage`, `ProviderType`, `RecognizerId`),
  export datatypes (`ExportFormat`, `ExportQuery`, `DateWindow`,
  `ActivityExportQuery`)

### Changed

- Regenerated the API schema against the updated platform handlers
- Schema generation now passes `--default-non-nullable false`, so a schema
  field that carries a `default` (e.g. `CursorPagination.includeCount`,
  `Login.rememberMe`) is typed as optional instead of required. Callers can
  omit these fields, e.g. `listPolicies(slug, { limit: 20 })`
- **Breaking:** `runs.downloadAuditJson()` and `runs.downloadAuditCsv()` are
  replaced by a single `runs.downloadAudit(workspaceSlug, runId, { format })`,
  where `format` is `csv` (default) or `json`, matching the merged
  `GET /runs/{runId}/audit` endpoint

## [0.31.0] - 2026-08-18

### Added

- `PasswordChange` datatype, a re-authenticated password change (current plus
  new password) now accepted on `UpdateAccount.password`

### Changed

- Regenerated the API schema against the updated platform handlers

## [0.30.0] - 2026-08-18

### Added

- `fetch` option on the client config and the standalone auth helpers, letting
  a host swap in a custom `fetch` implementation for every request. Defaults to
  the global `fetch`, so existing callers are unaffected. Useful for a desktop
  (Tauri) app passing `@tauri-apps/plugin-http`'s `fetch`, which performs the
  request in the native process and so is not subject to browser CORS

## [0.29.0] - 2026-08-14

### Added

- `SourceRef` datatype, a reference back to the original source (byte range
  plus, for a multi-file body, the container part) now carried on detections

### Changed

- Regenerated the API schema against the updated platform handlers

## [0.28.0] - 2026-08-14

### Added

- `LabelScope` datatype, a named set of labels a policy detects (replacing the
  removed label-vocabulary containers)
- The opaque id newtypes are now re-exported, so consumers can name them in
  their own signatures: `Handle`, `LabelRef`, `ConnectionId`, `RunId`,
  `WebhookId`

### Changed

- Regenerated the API schema against the updated platform handlers

### Removed

- **Breaking:** the `Labels` and `LabelGroup` policy label-vocabulary
  datatypes, replaced by `LabelScope`. The remaining label types (`LabelEntry`,
  `LabelLocale`, `Label`, `LabelRef`, `LocalizedText`) are unchanged

## [0.27.0] - 2026-08-14

### Added

- `PolicyDraft` datatype, the client-authored policy body used by
  `CreatePolicy` / `UpdatePolicy`
- `TemplateOrigin` (the template a `PolicyDefinition` was built from) and
  `AttributionKind` (the shape of an `Attribution`'s rationale) datatypes

### Changed

- Regenerated the API schema against the updated platform handlers
- **Breaking:** renamed the `OcrMode` datatype to `RasterMode`, matching
  `AuditContext.rasterMode`

### Removed

- **Breaking:** the `GdprArticle9` and `HipaaDeidentification` policy-template
  wrapper datatypes, now folded into `TemplateOrigin`. Their leaf enums
  (`GdprArticle9Treatment`, `GdprSensitiveScope`, `HipaaDeidMethod`,
  `HipaaAccountNumbers`) remain

## [0.26.0] - 2026-08-14

### Added

- `AuditHash` (audit-event digest) and `Category` (a label's coarse group)
  datatypes
- Policy-template config datatypes: `HipaaDeidentification`,
  `HipaaAccountNumbers`, `GdprArticle9`, `GdprSensitiveScope`

### Changed

- Regenerated the API schema against the updated platform handlers
- **Breaking:** renamed the per-modality audit-event datatypes, for each of
  text, image, audio, and tabular: `*Event` → `*AuditEvent`, `*EventKind` →
  `*AuditKind`, and `*Provenance` → `*AuditLog` (e.g. `TextEvent` →
  `TextAuditEvent`, `TextProvenance` → `TextAuditLog`)

## [0.25.0] - 2026-08-12

### Added

- `notifications.streamEvents()` streams the account's unread notification
  count as Server-Sent Events (typed `UnreadCountEvent`), with
  `notifications.events()` for the raw `text/event-stream` response
- `ActivityPayload` datatype, a discriminated union (on `activityType`)
  carrying each event's data, plus its named variant types
  (`WorkspaceActivityParams`, `MemberActivityParams`, `InviteActivityParams`,
  `ConnectionActivityParams`, `PipelineActivityParams`,
  `PipelineRunActivityParams`, `PolicyActivityParams`, `FileActivityParams`,
  `WebhookActivityParams`)
- `UnreadCountEvent` and `RunMetadata` datatypes

### Changed

- Regenerated the API schema against the updated platform handlers
- **Breaking:** the `Activity` datatype now carries a structured `payload`
  (`ActivityPayload`) instead of a flat `activityType` enum. Read the event
  type from `activity.payload.activityType`; the `ActivityType` datatype is
  removed
- **Breaking:** renamed the run event-stream methods for a consistent SSE
  surface across services — `runs.streamEventsResponse()` is now
  `runs.events()` (raw response), and `runs.streamEvents()` keeps its name
  (parsed events). Each service now exposes the same `events()` /
  `streamEvents()` pair

## [0.24.0] - 2026-08-12

### Added

- `NotificationPayload` datatype, a discriminated union (on `notifyType`)
  carrying each event's data, plus its nine named variant types:
  `MemberInvitedParams`, `MemberJoinedParams`, `ConnectionSyncCompletedParams`,
  `ConnectionSyncFailedParams`, `PipelineRunAnalyzedParams`,
  `PipelineRunCompletedParams`, `PipelineRunFailedParams`,
  `SystemAnnouncementParams`, and `SystemReportParams`

### Changed

- Regenerated the API schema against the updated platform handlers
- **Breaking:** the `Notification` datatype now carries a structured `payload`
  (`NotificationPayload`) instead of a flat `notifyType` enum. Read the event
  type from `notification.payload.notifyType`; each variant's data (e.g.
  `workspaceSlug`, `recordsSynced`, `runId`) hangs off the same object

## [0.23.0] - 2026-08-12

### Added

- `notifications.markAllRead()` marks every unread notification for the
  authenticated account as read and returns how many were marked
  (`MarkedReadStatus`)
- `notifications.markRead(notificationId)` marks a single notification as read
- `MarkedReadStatus` datatype (`{ markedRead }`)

### Changed

- Regenerated the API schema against the updated platform handlers

## [0.22.0] - 2026-08-12

### Added

- `PipelineRunsQuery` datatype, the filters accepted by the run-listing
  endpoints (`fileId`, `status`, `triggerType`, `triggeredBy`)
- `runs.listRuns()` and `runs.listPipelineRuns()` now accept those filters in
  their `query` argument (previously only `status` and pagination);
  `listRuns()` also accepts `pipelineId`

### Changed

- Regenerated the API schema against the updated platform handlers

## [0.21.0] - 2026-08-11

### Changed

- Regenerated the API schema against the updated platform handlers; the
  `CreatePipeline` datatype now accepts an optional `status` field, so a
  pipeline can be created directly as `enabled` instead of the default `draft`

## [0.20.0] - 2026-08-11

### Added

- `runs.streamEvents()` streams a run's status changes as Server-Sent Events,
  yielding each transition as a typed `RunStatusEvent` until the run settles:
  `for await (const { status } of nvisy.runs.streamEvents(ws, runId)) { ... }`
- `runs.streamEventsResponse()` for callers that want the raw `text/event-stream`
  `Response` instead of parsed events
- `RunStatusEvent` datatype (`{ runId, status }`)

### Changed

- Regenerated the API schema against the updated platform handlers; the run
  events endpoint now documents its `RunStatusEvent` payload

## [0.19.0] - 2026-08-11

### Added

- `runs.downloadAuditJson()` and `runs.downloadAuditCsv()` for downloading a
  run's audit as a pretty-printed JSON file or a zip of `entities.csv`,
  `provenance.csv`, and `reviews.csv`. Both return the raw `Response`

### Changed

- Regenerated the API schema against the updated platform handlers; the
  `PipelineSummary` datatype now carries a `createdBy` field

## [0.18.0] - 2026-08-11

### Changed

- Regenerated the API schema against the updated platform handlers
- Renamed the `recognizer` datatype module to `scope`, reflecting that the
  surviving types describe analysis scope and localization, not recognizers

### Removed

- **Breaking:** the recognizer-configuration datatypes the platform no longer
  exposes: `RecognizerParams`, `PatternRecognizerParams`, `ProviderSelection`,
  `CustomPatternRule`, `CustomPatternVariant`, `CustomPatternContext`,
  `CustomDictionary`, `CustomDictionaryTerm`, `PipelineDeduplication`,
  `MergingStrategyParams`, and `TiebreakerParams`. Scope/localization
  (`ScopeParams`, `ScopeMetadata`, `CountryCode`, `Language`, `Languages`,
  `LanguageSpan`, `LanguageProvenance`) and `Confidence` remain

## [0.17.0] - 2026-08-10

### Added

- Typed workspace settings datatypes: `WorkspaceSettings` (default retention
  plus OCR rasterization policy) and `OcrPolicy`
- Retention model datatypes: `RetentionSettings` (per-scope workspace
  retention) and `RetentionOverride` (a pipeline's per-scope override)
- Detection-result datatypes for the OCR mode a run actually used, reachable
  via `Audit`: `OcrMode` and `Dpi`

### Changed

- Regenerated the API schema against the updated platform handlers
- Renamed the `FileSource` datatype to `FileKind`, matching `File.fileKind`

### Removed

- **Breaking:** `FileSource` datatype (renamed to `FileKind`)
- **Breaking:** `Artifact` and `ArtifactType` datatypes. They are no longer
  part of the schema; `runs.redact()` already returns `PipelineRun`
- **Breaking:** `RetentionPolicy` and `RetentionScope` datatypes, superseded
  by `RetentionSettings` / `RetentionOverride`

## [0.16.0] - 2026-08-10

### Added

- `catalog` service for reading the deployment's built-in catalogs:
  `catalog.listLabels()` (`GET /catalog/labels/`) returns the label taxonomy,
  and `catalog.listRecognizers()` (`GET /catalog/recognizers/`) returns the
  engine's registered recognizers grouped into NER and LLM
- Catalog datatypes: `LabelCatalog`, `RecognizerCatalog`,
  `RegisteredRecognizer`
- Detection-result datatypes (`src/datatypes/audit.ts`), the model
  `runs.getDetections()` returns via `Audit`: the entity container
  (`EntityGroup`, `AuditContext`, `EntityCoRef`), redaction rationale
  (`Review`, `Attribution`, `LeakProfile`, `RuleMatch`), recognition detail
  (`ModelEvent`, `PatternEvent`, `OperatorId`, `RangeOfUint`), geometry and
  spans (`BoundingBox`, `Point`, `Polygon`, `Dimensions`, `TimeSpan`), and the
  per-modality entity/event/hint/location/provenance/data types for text,
  image, audio, and tabular content
- `ArtifactType` datatype, reachable from `Artifact`

### Changed

- Regenerated the API schema against the updated platform handlers
- The coverage audit now also flags schema types reachable from response
  bodies the SDK returns (`Audit`, `Artifact`), not only request bodies

### Removed

- **Breaking:** `PredicatedRule`, `TableRule`, and `DocumentPredicate`
  datatypes. The predicate grammar is now unified into the single `Predicate`
  union, and the two rule shapes are inlined variants of `PolicyRule`
  (`kind: "predicated"` / `kind: "table"`)

## [0.15.0] - 2026-08-09

### Added

- Connection config datatypes: `StorageConfig`, `LlmConfig` (LLM inference
  connections), `AnthropicCredentials`, `OpenAiCredentials`, and sync
  scheduling (`SyncSchedule`, `SyncScheduleInput`)
- Policy template treatment enums: `HipaaDeidMethod`, `GdprArticle9Treatment`,
  `PciDssPart`, `PciPanRender`
- Recognizer/detection config datatypes (`src/datatypes/recognizer.ts`):
  `RecognizerParams`, `PatternRecognizerParams`, `ProviderSelection`, custom
  rules/dictionaries (`CustomPatternRule`, `CustomPatternVariant`,
  `CustomPatternContext`, `CustomDictionary`, `CustomDictionaryTerm`),
  deduplication (`PipelineDeduplication`, `MergingStrategyParams`,
  `TiebreakerParams`), scope/localization (`ScopeParams`, `ScopeMetadata`,
  `CountryCode`, `Language`, `Languages`, `LanguageSpan`,
  `LanguageProvenance`), and `Confidence`

### Changed

- Regenerated the API schema against the updated platform handlers

## [0.14.0] - 2026-08-09

### Added

- `PolicyTemplate` datatype, the built-in template a new policy can be based
  on via `CreatePolicy.template` (`"hipaa_safe_harbor"`, `"gdpr_article9"`,
  `"pci_dss_pan_truncate"`, `"pci_dss_pan_hmac"`, `"ccpa"`)
- Policy-construction datatypes for building `CreatePolicy` / `UpdatePolicy`
  bodies: rules (`PredicatedRule`, `TableRule`, `Predicate`,
  `DocumentPredicate`), redactions (`ModalityRedactions`, `TextRedaction`,
  `ImageRedaction`, `AudioRedaction`, `TabularRedaction`), retention
  (`RetentionPolicy`, `Retention`, `RetentionScope`), the label vocabulary
  (`Labels`, `LabelGroup`, `LabelEntry`, `LabelLocale`, `Label`,
  `LocalizedText`), and detail types (`Color`, `Waveform`, `ClampBucket`,
  `ConfidenceThreshold`, `DateStyle`, `DateGranularity`, `LanguageTag`,
  `Sha2Algorithm`, `TerminalFallback`)

### Changed

- Regenerated the API schema against the updated platform handlers
- **BREAKING**: the detections result type is renamed `AnalyzedDocument` to
  `Audit`. `runs.getDetections()` now resolves to `Audit`.

## [0.13.0] - 2026-08-05

### Changed

- Regenerated the API schema against the updated platform handlers

### Removed

- **BREAKING**: `account.getAvatar()` and `workspaces.getAvatar()`. Avatar
  images are now served from a content-addressed path exposed as the
  `avatarUrl` field on the account/workspace; fetch that URL directly.
  Uploading (`uploadAvatar`) and deleting (`deleteAvatar`) are unchanged.

## [0.12.0] - 2026-08-05

### Added

- `@nvisy/sdk/webhooks` — utilities for receiving webhooks, built on Web
  Crypto (works in Node, browsers, edge runtimes, and workers):
  - `verifyWebhook()` / `constructEvent()` — verify a signature and parse the
    event from raw values
  - `verifyRequest()` / `constructEventFromRequest()` — accept a standard
    Fetch `Request`, for web-standard frameworks (Hono, Next.js App Router,
    Remix, SvelteKit, Deno, Bun, Cloudflare Workers)
  - `WEBHOOK_HEADERS` constant and `WebhookSignatureError`
  - HMAC-SHA256 verification with constant-time comparison and timestamp
    replay protection
- `AccountRef` datatype — the public account reference (username, display
  name, avatar) embedded in resources by their creator/trigger fields

### Changed

- Regenerated the API schema against the updated platform handlers

## [0.11.0] - 2026-08-04

### Added

- Avatar methods on `account` and `workspaces`: `getAvatar`, `uploadAvatar`,
  `deleteAvatar` (account keyed by `username`, workspace by `workspaceSlug`)
- `PolicySummary` and `PolicySummaryPage` datatypes

### Changed

- Regenerated the API schema against the updated platform handlers
- `policies.listPolicies()` now returns `PolicySummaryPage` (summaries)
- `Account` now includes an `avatarUrl` field

### Removed

- **BREAKING**: `PolicyPage` datatype (replaced by `PolicySummaryPage`)
- **BREAKING**: `PolicyAction` datatype (no longer part of the API)

## [0.10.0] - 2026-08-04

### Added

- `syncs.listWorkspaceSyncs()` to list all syncs across a workspace's
  connections (`GET /workspaces/{workspaceSlug}/syncs/`)

### Changed

- Regenerated the API schema against the updated platform handlers
- `connections.listConnections()` and `syncs.listWorkspaceSyncs()` accept a
  repeatable `provider` filter (`string[]`)

## [0.9.0] - 2026-08-04

### Changed

- Regenerated the API schema against the updated platform handlers
- **BREAKING**: paginated response types renamed from plural to singular
  base (e.g. `FilesPage` → `FilePage`, `ActivitiesPage` → `ActivityPage`,
  `PoliciesPage` → `PolicyPage`, `PipelineSummariesPage` →
  `PipelineSummaryPage`), matching the schema. All list methods return the
  renamed types.

### Added

- Connection provider config datatypes: `ConnectionConfig`, `S3Credentials`,
  `AzureCredentials`, `GcsCredentials` (needed to build a connection's
  `config`)
- Connection sync datatypes: `SyncMode`, `SyncStatus`, `SyncTriggerType`,
  `SyncDeletionPolicy`
- `Artifact` datatype for pipeline run artifacts
- `scripts/audit-coverage.mjs` and `audit:coverage` / `audit:coverage:remote`
  scripts to verify the SDK covers every spec operation (1:1)

## [0.8.0] - 2026-08-04

### Added

- `syncs` service for connection syncs: `startSync`, `listSyncs`, `getSync`,
  `cancelSync`
- `connections.verifyConnection()` to validate a connection's configuration
  and credentials
- `ConnectionSync`, `ConnectionSyncsPage`, `SyncConnection`, and
  `ConnectionVerification` datatypes

### Changed

- Regenerated the API schema against the updated platform handlers
- **BREAKING**: `connections.updateConnection()`,
  `policies.updatePolicy()`, and `webhooks.updateWebhook()` now issue
  `PATCH` instead of `PUT`
- **BREAKING**: `invites.replyToInvite()` now resolves to `Member` (the
  created member) instead of `Invite`

### Fixed

- **BREAKING**: `status.checkHealth()` no longer sends a request body on the
  `GET /health/` request. A GET with a body throws `TypeError: Request with
  GET method cannot have body` in browsers, which made the method unusable
  there. The method now takes no arguments (was `checkHealth(options?)`).

### Removed

- **BREAKING**: `CheckHealth` datatype (the health endpoint no longer accepts
  a request payload)

## [0.7.0] - 2026-08-02

### Added

- `FormatToken` and `ModalityToken` datatypes for the file `formats` and
  `modalities` filters

### Changed

- Regenerated the API schema against the updated platform handlers

### Removed

- **BREAKING**: `FileFormat` datatype (replaced by `FormatToken`)

## [0.6.0] - 2026-07-29

### Added

- `ApiToken.current` field, indicating which token authenticated the
  current request (set by the token listing endpoint)

### Changed

- Regenerated the API schema against the updated platform handlers

## [0.5.0] - 2026-07-12

### Added

- `account.getPublicAccount(username)` for public account profiles

### Changed

- Regenerated the API schema against the updated platform handlers
- **BREAKING**: resources are now addressed under their workspace. Workspaces
  are identified by slug (`workspaceSlug`), and item-level methods for
  connections, files, invites, members, pipelines, policies, runs, and
  webhooks now take the workspace slug as their first argument
- **BREAKING**: pipelines and policies are addressed by slug (`pipelineSlug`,
  `policySlug`); members and public accounts by `username`
- **BREAKING**: `runs` methods are workspace-scoped:
  `listRuns(workspaceSlug)`, `listPipelineRuns(workspaceSlug, pipelineSlug)`,
  `createRun(workspaceSlug, pipelineSlug, run)`,
  `getRun(workspaceSlug, runId)`, `getDetections(workspaceSlug, runId)`,
  `redact(workspaceSlug, runId)`
- **BREAKING**: `webhooks.createWebhook()` now returns `WebhookCreated`;
  `invites.sendInvite()` now returns `InviteSent`

### Removed

- **BREAKING**: `contexts` service and datatypes (no longer part of the API)

## [0.4.0] - 2026-07-12

### Added

- `contexts` service and datatypes (`Context`, `CreateContext`,
  `UpdateContext`, `ContextEntry`, `ContextsPage`)
- `connections` service and datatypes (`Connection`, `CreateConnection`,
  `UpdateConnection`, `ConnectionsQuery`, `ConnectionsPage`)
- `pipelines` service and datatypes (`Pipeline`, `CreatePipeline`,
  `UpdatePipeline`, `PipelineDefinition`, `PipelineStatus`, `PipelineSummary`,
  `PipelineSummariesPage`, and more)
- `policies` service and datatypes (`Policy`, `CreatePolicy`, `UpdatePolicy`,
  `PolicyRule`, `PolicyAction`, `PoliciesPage`)
- `Health` datatypes for the health endpoint (`Health`, `HealthStatus`,
  `ComponentHealth`, `CheckHealth`)

### Changed

- Regenerated the API schema against the redacted-pipeline platform API
- **BREAKING**: `runs` is now a pipeline-run service: `listRuns(pipelineId)`,
  `createRun(pipelineId)`, `getRun(runId)`, `getDetections(runId)`,
  `redact(runId)` (was integration-run based)
- **BREAKING**: `status.checkHealth()` now returns `Health` (was
  `MonitorStatus`)
- **BREAKING**: `NvisyApiError.resource` and `.suggestion` are now
  `string | undefined` (were `string | null`)

### Removed

- **BREAKING**: `annotations`, `comments`, `documents`, and `integrations`
  services and their datatypes (no longer part of the API)

## [0.3.0] - 2026-01-09

### Added

- Logging middleware (`withLogging: true` in config) for request/response
  logging
- Page types for all paginated responses: `ActivitiesPage`, `AnnotationsPage`,
  `ApiTokensPage`, `CommentsPage`, `DocumentsPage`, `FilesPage`,
  `IntegrationsPage`, `IntegrationRunsPage`, `InvitesPage`, `MembersPage`,
  `NotificationsPage`, `WebhooksPage`, `WorkspacesPage`

### Changed

- Renamed `Client` class to `Nvisy`
- Renamed service classes from `*Service` (e.g. `WorkspacesService` →
  `Workspaces`)
- Renamed service handler methods to include entity names (e.g. `list` →
  `listWorkspaces`)
- Renamed `ClientError` to `NvisyError` and `ApiError` to `NvisyApiError`
- `NvisyApiError` now extends `NvisyError`
- **BREAKING**: API path parameters now use camelCase (`workspaceId` instead of
  `workspace_id`)
- **BREAKING**: Pagination changed from offset-based to cursor-based
  - Query params: `offset`/`limit` → `limit`/`after`
  - Pagination type: `Pagination` → `CursorPagination`
- **BREAKING**: All list methods now return paginated response objects instead
  of arrays
  - Return type: `Promise<T[]>` → `Promise<TPage>` (e.g., `WorkspacesPage`)
  - Response structure: `{ items: T[], total?: number, nextCursor?: string }`
- **BREAKING**: Comments service methods simplified
  - `updateComment(fileId, commentId, ...)` → `updateComment(commentId, ...)`
  - `deleteComment(fileId, commentId)` → `deleteComment(commentId)`
- Renamed query types to match schema (dropped `Query` suffix)
- Renamed request types (dropped `Request` suffix)

### Removed

- `ConfigError` and `NetworkError` classes (use `NvisyError` instead)
- Re-exports of datatypes and services from main entry point (use
  `@nvisy/sdk/datatypes` and `@nvisy/sdk/services`)
- `DocumentStatus` type (removed from API)
- `ListIntegrationsQuery` type (integration type filter removed)

## [0.2.0] - 2025-06-15

### Added

- Generated OpenAPI schema types for type-safe API calls
- `Client.withApiToken()` method to create a new client with a different token
- Error middleware for automatic API error handling
- Full API coverage with services for all endpoints
- Comprehensive JSDoc documentation for all public APIs

### Changed

- Client now requires `apiToken` in configuration
- Refactored all services to use `openapi-fetch` for type-safe API calls
- Improved error handling with `ApiError`
- Services now throw `ApiError` automatically via middleware
- Datatypes now re-export schema types with convenient aliases
- Services are created on-demand via Client getters

### Removed

- `ClientBuilder` class and `Client.builder()` method
- `Client.fromEnvironment()` method
- Environment variable support (`NVISY_API_TOKEN`, `NVISY_BASE_URL`,
  `NVISY_USER_AGENT`)
- Manual type definitions in datatypes (now use schema re-exports)

## [0.1.0] - 2025-10-15

### Added

- Initial release of the Nvisy SDK
- `Client` class for interacting with the Nvisy document processing API
- `ClientBuilder` class for fluent configuration building
- Comprehensive error handling with `ClientError` and other error classes
- Configuration management with environment variable support
- TypeScript support with full type definitions
- Multiple export paths for individual modules
- Custom header support with validation

### Features

- Fluent API for client configuration
- Built-in validation for all configuration options
- Comprehensive test coverage
- Modern ES2022+ JavaScript target
- Tree-shakeable ESM builds

### Error Handling

- Structured error responses with `name`, `message`, and `context` fields
- Automatic retry logic for server errors and rate limiting
- HTTP status code classification (client vs server errors)
- Network error handling for timeouts, DNS resolution, and connection issues
- Configuration validation with detailed error messages

[Unreleased]: https://github.com/nvisycom/sdk-ts/compare/v0.74.0...HEAD
[0.74.0]: https://github.com/nvisycom/sdk-ts/compare/v0.73.0...v0.74.0
[0.73.0]: https://github.com/nvisycom/sdk-ts/compare/v0.72.0...v0.73.0
[0.72.0]: https://github.com/nvisycom/sdk-ts/compare/v0.71.0...v0.72.0
[0.71.0]: https://github.com/nvisycom/sdk-ts/compare/v0.70.0...v0.71.0
[0.70.0]: https://github.com/nvisycom/sdk-ts/compare/v0.69.0...v0.70.0
[0.69.0]: https://github.com/nvisycom/sdk-ts/compare/v0.68.0...v0.69.0
[0.68.0]: https://github.com/nvisycom/sdk-ts/compare/v0.67.0...v0.68.0
[0.67.0]: https://github.com/nvisycom/sdk-ts/compare/v0.66.0...v0.67.0
[0.66.0]: https://github.com/nvisycom/sdk-ts/compare/v0.65.0...v0.66.0
[0.65.0]: https://github.com/nvisycom/sdk-ts/compare/v0.64.0...v0.65.0
[0.64.0]: https://github.com/nvisycom/sdk-ts/compare/v0.63.0...v0.64.0
[0.63.0]: https://github.com/nvisycom/sdk-ts/compare/v0.62.0...v0.63.0
[0.62.0]: https://github.com/nvisycom/sdk-ts/compare/v0.61.0...v0.62.0
[0.61.0]: https://github.com/nvisycom/sdk-ts/compare/v0.60.0...v0.61.0
[0.60.0]: https://github.com/nvisycom/sdk-ts/compare/v0.59.0...v0.60.0
[0.59.0]: https://github.com/nvisycom/sdk-ts/compare/v0.58.0...v0.59.0
[0.58.0]: https://github.com/nvisycom/sdk-ts/compare/v0.57.0...v0.58.0
[0.57.0]: https://github.com/nvisycom/sdk-ts/compare/v0.56.0...v0.57.0
[0.56.0]: https://github.com/nvisycom/sdk-ts/compare/v0.55.0...v0.56.0
[0.55.0]: https://github.com/nvisycom/sdk-ts/compare/v0.54.0...v0.55.0
[0.54.0]: https://github.com/nvisycom/sdk-ts/compare/v0.53.0...v0.54.0
[0.53.0]: https://github.com/nvisycom/sdk-ts/compare/v0.52.0...v0.53.0
[0.52.0]: https://github.com/nvisycom/sdk-ts/compare/v0.51.0...v0.52.0
[0.51.0]: https://github.com/nvisycom/sdk-ts/compare/v0.50.0...v0.51.0
[0.50.0]: https://github.com/nvisycom/sdk-ts/compare/v0.49.0...v0.50.0
[0.49.0]: https://github.com/nvisycom/sdk-ts/compare/v0.48.0...v0.49.0
[0.48.0]: https://github.com/nvisycom/sdk-ts/compare/v0.47.0...v0.48.0
[0.47.0]: https://github.com/nvisycom/sdk-ts/compare/v0.46.0...v0.47.0
[0.46.0]: https://github.com/nvisycom/sdk-ts/compare/v0.45.0...v0.46.0
[0.45.0]: https://github.com/nvisycom/sdk-ts/compare/v0.44.0...v0.45.0
[0.44.0]: https://github.com/nvisycom/sdk-ts/compare/v0.43.0...v0.44.0
[0.43.0]: https://github.com/nvisycom/sdk-ts/compare/v0.42.0...v0.43.0
[0.42.0]: https://github.com/nvisycom/sdk-ts/compare/v0.41.0...v0.42.0
[0.41.0]: https://github.com/nvisycom/sdk-ts/compare/v0.40.0...v0.41.0
[0.40.0]: https://github.com/nvisycom/sdk-ts/compare/v0.39.0...v0.40.0
[0.39.0]: https://github.com/nvisycom/sdk-ts/compare/v0.38.0...v0.39.0
[0.38.0]: https://github.com/nvisycom/sdk-ts/compare/v0.37.0...v0.38.0
[0.37.0]: https://github.com/nvisycom/sdk-ts/compare/v0.36.0...v0.37.0
[0.36.0]: https://github.com/nvisycom/sdk-ts/compare/v0.35.0...v0.36.0
[0.35.0]: https://github.com/nvisycom/sdk-ts/compare/v0.34.0...v0.35.0
[0.34.0]: https://github.com/nvisycom/sdk-ts/compare/v0.33.0...v0.34.0
[0.33.0]: https://github.com/nvisycom/sdk-ts/compare/v0.32.0...v0.33.0
[0.32.0]: https://github.com/nvisycom/sdk-ts/compare/v0.31.0...v0.32.0
[0.31.0]: https://github.com/nvisycom/sdk-ts/compare/v0.30.0...v0.31.0
[0.30.0]: https://github.com/nvisycom/sdk-ts/compare/v0.29.0...v0.30.0
[0.29.0]: https://github.com/nvisycom/sdk-ts/compare/v0.28.0...v0.29.0
[0.28.0]: https://github.com/nvisycom/sdk-ts/compare/v0.27.0...v0.28.0
[0.27.0]: https://github.com/nvisycom/sdk-ts/compare/v0.26.0...v0.27.0
[0.26.0]: https://github.com/nvisycom/sdk-ts/compare/v0.25.0...v0.26.0
[0.25.0]: https://github.com/nvisycom/sdk-ts/compare/v0.24.0...v0.25.0
[0.24.0]: https://github.com/nvisycom/sdk-ts/compare/v0.23.0...v0.24.0
[0.23.0]: https://github.com/nvisycom/sdk-ts/compare/v0.22.0...v0.23.0
[0.22.0]: https://github.com/nvisycom/sdk-ts/compare/v0.21.0...v0.22.0
[0.21.0]: https://github.com/nvisycom/sdk-ts/compare/v0.20.0...v0.21.0
[0.20.0]: https://github.com/nvisycom/sdk-ts/compare/v0.19.0...v0.20.0
[0.19.0]: https://github.com/nvisycom/sdk-ts/compare/v0.18.0...v0.19.0
[0.18.0]: https://github.com/nvisycom/sdk-ts/compare/v0.17.0...v0.18.0
[0.17.0]: https://github.com/nvisycom/sdk-ts/compare/v0.16.0...v0.17.0
[0.16.0]: https://github.com/nvisycom/sdk-ts/compare/v0.15.0...v0.16.0
[0.15.0]: https://github.com/nvisycom/sdk-ts/compare/v0.14.0...v0.15.0
[0.14.0]: https://github.com/nvisycom/sdk-ts/compare/v0.13.0...v0.14.0
[0.13.0]: https://github.com/nvisycom/sdk-ts/compare/v0.12.0...v0.13.0
[0.12.0]: https://github.com/nvisycom/sdk-ts/compare/v0.11.0...v0.12.0
[0.11.0]: https://github.com/nvisycom/sdk-ts/compare/v0.10.0...v0.11.0
[0.10.0]: https://github.com/nvisycom/sdk-ts/compare/v0.9.0...v0.10.0
[0.9.0]: https://github.com/nvisycom/sdk-ts/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/nvisycom/sdk-ts/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/nvisycom/sdk-ts/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/nvisycom/sdk-ts/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/nvisycom/sdk-ts/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/nvisycom/sdk-ts/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/nvisycom/sdk-ts/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/nvisycom/sdk-ts/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/nvisycom/sdk-ts/releases/tag/v0.1.0
