import type { components } from "@/schema/api.js";

type Schemas = components["schemas"];

// The detection audit model: the entity trails a detection's report folds
// together. A modality-tagged tree of recognized entities, each with its full
// audit trail (the events in its life) and location within the document.

/**
 * The charset a text part was read in, when it was not UTF-8: where it applied,
 * which charset, and how it was found.
 */
export type CharsetItem = Schemas["CharsetItem"];
/**
 * How a charset was found: a byte-order mark, the content type, the document's
 * own declaration, assumed UTF-8, or guessed from the bytes.
 */
export type CharsetSource = Schemas["CharsetSource"];
/** The applied report every entity's trail folds into at redaction time. */
export type AppliedReport = Schemas["AppliedReport"];
/** A modality analyzed, with the recognizers and enrichers that ran over it. */
export type Analyzed = Schemas["Analyzed"];
/** What a codec does with the content a reader of the document never sees. */
export type HiddenContentPolicy = Schemas["HiddenContentPolicy"];
/** A kind of hidden content a codec stripped, named with how many it removed. */
export type StrippedItem = Schemas["StrippedItem"];
/** What a caller asserts about the document being processed. */
export type DocumentContext = Schemas["DocumentContext"];
/**
 * Coreference identifier shared by entities that denote the same real-world
 * thing.
 */
export type EntityCoRef = Schemas["EntityCoRef"];
/** One text part of a detection report: its entities, tagged `text`. */
export type TextReportPart = Schemas["TextReportPart"];
/** One image part of a detection report: its entities, tagged `image`. */
export type ImageReportPart = Schemas["ImageReportPart"];
/** One audio part of a detection report: its entities, tagged `audio`. */
export type AudioReportPart = Schemas["AudioReportPart"];
/** One tabular part of a detection report: its entities, tagged `tabular`. */
export type TabularReportPart = Schemas["TabularReportPart"];
/** One metadata part of a detection report: its entities, tagged `metadata`. */
export type MetadataReportPart = Schemas["MetadataReportPart"];

// Report summary: a report's entities without their trails — what each says,
// whether a reviewer suppressed it, and where it came from.
/** A report's entities without their trails, shaped like the report itself. */
export type ReportSummary = Schemas["ReportSummary"];
/**
 * One part of a report summary and its entities (each without its trail),
 * tagged by the modality they were decoded as.
 */
export type PartSummary = Schemas["PartSummary"];
/**
 * One entity of a report with its full trail, tagged by modality — what a
 * single-entity read returns.
 */
export type PartEntity = Schemas["PartEntity"];
/**
 * One origin of an entity: a pattern or model recognition, a flagged item, or
 * a reviewer's addition.
 */
export type EntityOrigin = Schemas["EntityOrigin"];
/** The kind of an audit event, by the tag it is written under. */
export type AuditKindTag = Schemas["AuditKindTag"];
/** One text entity of a report summary, without its trail. */
export type TextEntitySummary = Schemas["TextEntitySummary"];
/** One text entity with its full trail, tagged `text`. */
export type TextEntityPart = Schemas["TextEntityPart"];
/** One image entity of a report summary, without its trail. */
export type ImageEntitySummary = Schemas["ImageEntitySummary"];
/** One image entity with its full trail, tagged `image`. */
export type ImageEntityPart = Schemas["ImageEntityPart"];
/** One audio entity of a report summary, without its trail. */
export type AudioEntitySummary = Schemas["AudioEntitySummary"];
/** One audio entity with its full trail, tagged `audio`. */
export type AudioEntityPart = Schemas["AudioEntityPart"];
/** One tabular entity of a report summary, without its trail. */
export type TabularEntitySummary = Schemas["TabularEntitySummary"];
/** One tabular entity with its full trail, tagged `tabular`. */
export type TabularEntityPart = Schemas["TabularEntityPart"];
/** One metadata entity of a report summary, without its trail. */
export type MetadataEntitySummary = Schemas["MetadataEntitySummary"];
/** One metadata entity with its full trail, tagged `metadata`. */
export type MetadataEntityPart = Schemas["MetadataEntityPart"];

/** Reviewer edits for one document, one list per modality. */
export type EditSet = Schemas["EditSet"];

// Hidden content a codec strips (metadata, comments, authorship) and the
// reviewer decisions over it.
/** One item of hidden content a codec strips, like a comment or EXIF tag. */
export type HiddenContent = Schemas["HiddenContent"];
/**
 * The kind of a `HiddenContent` item, for choosing what to do with it:
 * `Metadata` and `Collaboration` are policy-driven; every other kind is
 * always stripped.
 */
export type HiddenContentKind = Schemas["HiddenContentKind"];
/** What happens to one kind of hidden content: stripped, scanned, or flagged. */
export type Disposition = Schemas["Disposition"];
/**
 * A reviewer's decisions about one document's hidden content. Empty by
 * default: with no decision, anonymize removes exactly the items analyze
 * marked sensitive.
 */
export type HiddenContentEdits = Schemas["HiddenContentEdits"];
/** One hidden-content item a reviewer decided about. */
export type HiddenChoice = Schemas["HiddenChoice"];
/** A reviewer's decision to remove every hidden-content item. */
export type RemoveAll = Schemas["RemoveAll"];

// Redaction decision, execution, and the rationale behind them.
/**
 * The redaction *decision*: which operator was picked to hide the entity,
 * recorded before it is applied so it can be reviewed (and the entity edited)
 * first. It carries the whole decision — which operator, how much its output
 * leaks, which rule chose it, and the policy's rationale. The per-modality
 * `*Redacted` event that applies it names this event by its hash.
 */
export type Selected = Schemas["Selected"];
/** What a redacted output leaks about the original it replaced. */
export type LeakProfile = Schemas["LeakProfile"];
/**
 * Which selection rule bound an operator to an entity — the automatic "why"
 * behind a redaction. A serializable summary recorded on the `Selected`
 * event, not the live rule.
 */
export type RuleMatch = Schemas["RuleMatch"];

// Attribution: the rationale behind a redaction.
/**
 * Author-supplied rationale for a redaction: *under what authority* it was
 * made.
 */
export type Attribution = Schemas["Attribution"];
/**
 * A `Cited` rationale: a citable authority, the citation within it, and an
 * optional rationale for why it applies.
 */
export type CitedAttribution = Schemas["CitedAttribution"];
/**
 * A `Freeform` rationale: a policy label and an optional human description,
 * with no formal citation.
 */
export type FreeformAttribution = Schemas["FreeformAttribution"];

// Component, model, and pattern identity, and reconciliation event detail.
/**
 * A pipeline component's name and version — a recognizer, enricher, or
 * operator — so the audit trail records not just *which* component ran but
 * *which build* of it.
 */
export type ComponentId = Schemas["ComponentId"];
/** Identifies the model behind a `Model` match, by name and, when known, version. */
export type ModelId = Schemas["ModelId"];
/** The rule behind a `Pattern` match: its name, regex, and validator. */
export type PatternRule = Schemas["PatternRule"];
/**
 * A competing detection of a different label over the same span was left
 * *unresolved*: both entities survive, flagged for a human. Recorded on each
 * entity of the contested pair, naming the other.
 */
export type Contested = Schemas["Contested"];
/**
 * A competing detection of a *different* label lost to this entity. It covered
 * the same span; the loser is kept beside it, its own trail holding a
 * `Dropped` event superseded by this one.
 */
export type Resolved = Schemas["Resolved"];
/**
 * Detection left this entity out of its findings: a layer rejected it, or
 * another entity superseded it. The entity is kept so the trail says why it is
 * missing, but redaction leaves it alone unless a reviewer confirms it.
 */
export type Dropped = Schemas["Dropped"];
/**
 * The entity's confidence was rescaled by the factor its recognizer's
 * calibration gives its label.
 */
export type Calibrated = Schemas["Calibrated"];
/**
 * A confidence multiplier: finite and non-negative, stored in whole
 * millionths. A large finite factor is capped so every multiplier at or above
 * the cap scales a score the same, and a scaled `Confidence` clamps to
 * `[0, 1]`.
 */
export type Multiplier = Schemas["Multiplier"];

// Audit-event digest and the coarse category a label belongs to.
/** A 32-byte BLAKE3 digest that links and verifies an audit trail's events. */
export type AuditDigest = Schemas["AuditDigest"];

/** Half-open `[start, end)` index range. Generated name; a plain uint range. */
export type RangeOfUint = Schemas["Range_of_uint"];

// Reference back to the original source (byte range + optional container part).
/**
 * A reference back to the original source: a byte range, and, for a
 * container whose body spans several files, which part that range indexes.
 */
export type SourceRef = Schemas["SourceRef"];

// Geometry / spans, shared across modalities. Coordinates are f64.
/** Axis-aligned bounding box in f64 pixel coordinates. */
export type BoundingBox = Schemas["BoundingBoxF64"];
/** A point in f64 pixel coordinates. */
export type Point = Schemas["PointF64"];
/** A polygon whose vertices are f64 pixel coordinates. */
export type Polygon = Schemas["PolygonF64"];
/** Half-open `[start, end)` stream interval, measured in microseconds. */
export type TimeSpan = Schemas["TimeSpan"];
/**
 * An axis-aligned box in normalized `0.0..=1.0` coordinates, top-left origin:
 * `(0, 0)` is the top-left corner of the medium and `(1, 1)` the
 * bottom-right, with `y` increasing downward.
 */
export type UnitBoundingBox = Schemas["UnitBoundingBox"];

// Each modality below exposes the same family: an entity, its audit DAG
// (event / kind / log), located hints, a location type, model/pattern
// recognition detail, the reviewer events (manual, edit, add, retag), and the
// per-modality redaction execution and other decision/annotation events.

// Text modality.
/** Detected piece of sensitive information within some medium. */
export type TextEntity = Schemas["TextEntity"];
/**
 * One node in an entity's audit DAG: a thing that happened, with its effect
 * on confidence and its tamper-evident links.
 */
export type TextAuditEvent = Schemas["TextAuditEvent"];
/**
 * Kind of an `AuditEvent`, carrying its event-specific detail and the
 * rationale for why it happened.
 */
export type TextAuditKind = Schemas["TextAuditKind"];
/**
 * Full audit trail of an `Entity`: every `AuditEvent` in its life, as a
 * tamper-evident DAG.
 */
export type TextAuditLog = Schemas["TextAuditLog"];
/**
 * Located, out-of-band context a recognizer may treat as in-context for a
 * nearby value.
 */
export type TextHint = Schemas["TextHint"];
/** Where an entity sits in text: a byte span and how it maps to the source. */
export type TextLocation = Schemas["TextLocation"];
/**
 * A location detected over decoded text: always a byte span, plus where that
 * text physically lives.
 */
export type Detected = Schemas["Detected"];
/**
 * A reviewer's mark with no decoded span, anchored to the whole location. (A
 * mark on plain text gives a byte range, so it is an inline `Detected`
 * location, not a `Marked` — hence no inline variant here.)
 */
export type Marked = Schemas["Marked"];
/**
 * Detail of a model/NER recognition: a model matched at `location`, with its
 * metadata in `model`.
 */
export type TextModel = Schemas["TextModel"];
/**
 * Detail of a pattern/dictionary recognition: a recognizer matched at
 * `location`, with the pattern metadata in `pattern`.
 */
export type TextPattern = Schemas["TextPattern"];
/**
 * A reviewer's decision about an entity: they suppressed, confirmed,
 * relabelled, or relocated it. Its provenance is a person's decision, not a
 * recognizer's, so the trail records what the decision set, *who* made it (the
 * `by` field), and *why* (an `Attribution`, when supplied).
 */
export type TextManual = Schemas["TextManual"];
/**
 * One change to an analyzed document: a tagged union whose `add` carries an
 * inclusion detection missed, `retag` a correction to an existing detection,
 * and `suppress` a decision to leave the target entity alone.
 */
export type TextEdit = Schemas["TextEdit"];
/**
 * The redaction *execution*: the entity was hidden by applying the decision a
 * `Selected` event records, at a location. It names that selection event by
 * its hash.
 */
export type TextRedacted = Schemas["TextRedacted"];
/**
 * Detail of an annotation: what became known about an entity besides a
 * decision about it (where it matched, its language, its coreference cluster,
 * a mark resolved to the span it covers).
 */
export type TextAnnotated = Schemas["TextAnnotated"];
/**
 * Several detections of the same finding were fused into this one entity,
 * located at the span that covers them all.
 */
export type TextFused = Schemas["TextFused"];
/**
 * A reviewer's inclusion: an entity detection missed (a false negative). It
 * starts the entity's trail and is redacted like any detected one.
 */
export type TextIncluded = Schemas["TextIncluded"];
/**
 * Detail of a flagged item: hidden content (a metadata field, a comment, an
 * author, a tracked deletion) its format names and that was made a redaction
 * subject at `location`, with its kind in `content`.
 */
export type TextFlagged = Schemas["TextFlagged"];
/** A context keyword near the entity lifted its confidence. */
export type TextRefined = Schemas["TextRefined"];

// Image modality.
/** Detected piece of sensitive information within some medium. */
export type ImageEntity = Schemas["ImageEntity"];
/**
 * One node in an entity's audit DAG: a thing that happened, with its effect
 * on confidence and its tamper-evident links.
 */
export type ImageAuditEvent = Schemas["ImageAuditEvent"];
/**
 * Kind of an `AuditEvent`, carrying its event-specific detail and the
 * rationale for why it happened.
 */
export type ImageAuditKind = Schemas["ImageAuditKind"];
/**
 * Full audit trail of an `Entity`: every `AuditEvent` in its life, as a
 * tamper-evident DAG.
 */
export type ImageAuditLog = Schemas["ImageAuditLog"];
/**
 * Located, out-of-band context a recognizer may treat as in-context for a
 * nearby value.
 */
export type ImageHint = Schemas["ImageHint"];
/** A region of an image: a bounding box, optionally a tighter polygon. */
export type ImageLocation = Schemas["ImageLocation"];
/**
 * Detail of a model/NER recognition: a model matched at `location`, with its
 * metadata in `model`.
 */
export type ImageModel = Schemas["ImageModel"];
/**
 * Detail of a pattern/dictionary recognition: a recognizer matched at
 * `location`, with the pattern metadata in `pattern`.
 */
export type ImagePattern = Schemas["ImagePattern"];
/**
 * A reviewer's decision about an entity: they suppressed, confirmed,
 * relabelled, or relocated it. Its provenance is a person's decision, not a
 * recognizer's, so the trail records what the decision set, *who* made it (the
 * `by` field), and *why* (an `Attribution`, when supplied).
 */
export type ImageManual = Schemas["ImageManual"];
/**
 * One change to an analyzed document: a tagged union whose `add` carries an
 * inclusion detection missed, `retag` a correction to an existing detection,
 * and `suppress` a decision to leave the target entity alone.
 */
export type ImageEdit = Schemas["ImageEdit"];
/**
 * The redaction *execution*: the entity was hidden by applying the decision a
 * `Selected` event records, at a location. It names that selection event by
 * its hash.
 */
export type ImageRedacted = Schemas["ImageRedacted"];
/**
 * Detail of an annotation: what became known about an entity besides a
 * decision about it (where it matched, its language, its coreference cluster,
 * a mark resolved to the span it covers).
 */
export type ImageAnnotated = Schemas["ImageAnnotated"];
/**
 * Several detections of the same finding were fused into this one entity,
 * located at the span that covers them all.
 */
export type ImageFused = Schemas["ImageFused"];
/**
 * A reviewer's inclusion: an entity detection missed (a false negative). It
 * starts the entity's trail and is redacted like any detected one.
 */
export type ImageIncluded = Schemas["ImageIncluded"];
/**
 * Detail of a flagged item: hidden content (a metadata field, a comment, an
 * author, a tracked deletion) its format names and that was made a redaction
 * subject at `location`, with its kind in `content`.
 */
export type ImageFlagged = Schemas["ImageFlagged"];
/** A context keyword near the entity lifted its confidence. */
export type ImageRefined = Schemas["ImageRefined"];

// Audio modality.
/** Detected piece of sensitive information within some medium. */
export type AudioEntity = Schemas["AudioEntity"];
/**
 * One node in an entity's audit DAG: a thing that happened, with its effect
 * on confidence and its tamper-evident links.
 */
export type AudioAuditEvent = Schemas["AudioAuditEvent"];
/**
 * Kind of an `AuditEvent`, carrying its event-specific detail and the
 * rationale for why it happened.
 */
export type AudioAuditKind = Schemas["AudioAuditKind"];
/**
 * Full audit trail of an `Entity`: every `AuditEvent` in its life, as a
 * tamper-evident DAG.
 */
export type AudioAuditLog = Schemas["AudioAuditLog"];
/**
 * Located, out-of-band context a recognizer may treat as in-context for a
 * nearby value.
 */
export type AudioHint = Schemas["AudioHint"];
/** A `TimeSpan` within audio content, with an optional speaker label. */
export type AudioLocation = Schemas["AudioLocation"];
/**
 * Detail of a model/NER recognition: a model matched at `location`, with its
 * metadata in `model`.
 */
export type AudioModel = Schemas["AudioModel"];
/**
 * Detail of a pattern/dictionary recognition: a recognizer matched at
 * `location`, with the pattern metadata in `pattern`.
 */
export type AudioPattern = Schemas["AudioPattern"];
/**
 * A reviewer's decision about an entity: they suppressed, confirmed,
 * relabelled, or relocated it. Its provenance is a person's decision, not a
 * recognizer's, so the trail records what the decision set, *who* made it (the
 * `by` field), and *why* (an `Attribution`, when supplied).
 */
export type AudioManual = Schemas["AudioManual"];
/**
 * One change to an analyzed document: a tagged union whose `add` carries an
 * inclusion detection missed, `retag` a correction to an existing detection,
 * and `suppress` a decision to leave the target entity alone.
 */
export type AudioEdit = Schemas["AudioEdit"];
/**
 * The redaction *execution*: the entity was hidden by applying the decision a
 * `Selected` event records, at a location. It names that selection event by
 * its hash.
 */
export type AudioRedacted = Schemas["AudioRedacted"];
/**
 * Detail of an annotation: what became known about an entity besides a
 * decision about it (where it matched, its language, its coreference cluster,
 * a mark resolved to the span it covers).
 */
export type AudioAnnotated = Schemas["AudioAnnotated"];
/**
 * Several detections of the same finding were fused into this one entity,
 * located at the span that covers them all.
 */
export type AudioFused = Schemas["AudioFused"];
/**
 * A reviewer's inclusion: an entity detection missed (a false negative). It
 * starts the entity's trail and is redacted like any detected one.
 */
export type AudioIncluded = Schemas["AudioIncluded"];
/**
 * Detail of a flagged item: hidden content (a metadata field, a comment, an
 * author, a tracked deletion) its format names and that was made a redaction
 * subject at `location`, with its kind in `content`.
 */
export type AudioFlagged = Schemas["AudioFlagged"];
/** A context keyword near the entity lifted its confidence. */
export type AudioRefined = Schemas["AudioRefined"];

// Tabular modality.
/** Detected piece of sensitive information within some medium. */
export type TabularEntity = Schemas["TabularEntity"];
/**
 * One node in an entity's audit DAG: a thing that happened, with its effect
 * on confidence and its tamper-evident links.
 */
export type TabularAuditEvent = Schemas["TabularAuditEvent"];
/**
 * Kind of an `AuditEvent`, carrying its event-specific detail and the
 * rationale for why it happened.
 */
export type TabularAuditKind = Schemas["TabularAuditKind"];
/**
 * Full audit trail of an `Entity`: every `AuditEvent` in its life, as a
 * tamper-evident DAG.
 */
export type TabularAuditLog = Schemas["TabularAuditLog"];
/**
 * Located, out-of-band context a recognizer may treat as in-context for a
 * nearby value.
 */
export type TabularHint = Schemas["TabularHint"];
/** A cell in tabular content by row and column, optionally a byte range in it. */
export type TabularLocation = Schemas["TabularLocation"];
/**
 * Detail of a model/NER recognition: a model matched at `location`, with its
 * metadata in `model`.
 */
export type TabularModel = Schemas["TabularModel"];
/**
 * Detail of a pattern/dictionary recognition: a recognizer matched at
 * `location`, with the pattern metadata in `pattern`.
 */
export type TabularPattern = Schemas["TabularPattern"];
/**
 * A reviewer's decision about an entity: they suppressed, confirmed,
 * relabelled, or relocated it. Its provenance is a person's decision, not a
 * recognizer's, so the trail records what the decision set, *who* made it (the
 * `by` field), and *why* (an `Attribution`, when supplied).
 */
export type TabularManual = Schemas["TabularManual"];
/**
 * One change to an analyzed document: a tagged union whose `add` carries an
 * inclusion detection missed, `retag` a correction to an existing detection,
 * and `suppress` a decision to leave the target entity alone.
 */
export type TabularEdit = Schemas["TabularEdit"];
/**
 * The redaction *execution*: the entity was hidden by applying the decision a
 * `Selected` event records, at a location. It names that selection event by
 * its hash.
 */
export type TabularRedacted = Schemas["TabularRedacted"];
/**
 * Detail of an annotation: what became known about an entity besides a
 * decision about it (where it matched, its language, its coreference cluster,
 * a mark resolved to the span it covers).
 */
export type TabularAnnotated = Schemas["TabularAnnotated"];
/**
 * Several detections of the same finding were fused into this one entity,
 * located at the span that covers them all.
 */
export type TabularFused = Schemas["TabularFused"];
/**
 * A reviewer's inclusion: an entity detection missed (a false negative). It
 * starts the entity's trail and is redacted like any detected one.
 */
export type TabularIncluded = Schemas["TabularIncluded"];
/**
 * Detail of a flagged item: hidden content (a metadata field, a comment, an
 * author, a tracked deletion) its format names and that was made a redaction
 * subject at `location`, with its kind in `content`.
 */
export type TabularFlagged = Schemas["TabularFlagged"];
/** A context keyword near the entity lifted its confidence. */
export type TabularRefined = Schemas["TabularRefined"];

// Metadata modality: a document's out-of-band fields (EXIF tags, file
// timestamps, document properties) surfaced as redaction subjects. Mirrors the
// other modalities but has no reviewer add/edit/retag events and no operator
// spec of its own.
/** Detected piece of sensitive information within some medium. */
export type MetadataEntity = Schemas["MetadataEntity"];
/**
 * One node in an entity's audit DAG: a thing that happened, with its effect
 * on confidence and its tamper-evident links.
 */
export type MetadataAuditEvent = Schemas["MetadataAuditEvent"];
/**
 * Kind of an `AuditEvent`, carrying its event-specific detail and the
 * rationale for why it happened.
 */
export type MetadataAuditKind = Schemas["MetadataAuditKind"];
/**
 * Full audit trail of an `Entity`: every `AuditEvent` in its life, as a
 * tamper-evident DAG.
 */
export type MetadataAuditLog = Schemas["MetadataAuditLog"];
/**
 * Located, out-of-band context a recognizer may treat as in-context for a
 * nearby value.
 */
export type MetadataHint = Schemas["MetadataHint"];
/**
 * A metadata field addressed by its key, optionally narrowed to some bytes of
 * its value.
 */
export type MetadataLocation = Schemas["MetadataLocation"];
/**
 * Detail of a model/NER recognition: a model matched at `location`, with its
 * metadata in `model`.
 */
export type MetadataModel = Schemas["MetadataModel"];
/**
 * Detail of a pattern/dictionary recognition: a recognizer matched at
 * `location`, with the pattern metadata in `pattern`.
 */
export type MetadataPattern = Schemas["MetadataPattern"];
/**
 * A reviewer's decision about an entity: they suppressed, confirmed,
 * relabelled, or relocated it. Its provenance is a person's decision, not a
 * recognizer's, so the trail records what the decision set, *who* made it (the
 * `by` field), and *why* (an `Attribution`, when supplied).
 */
export type MetadataManual = Schemas["MetadataManual"];
/**
 * The redaction *execution*: the entity was hidden by applying the decision a
 * `Selected` event records, at a location. It names that selection event by
 * its hash.
 */
export type MetadataRedacted = Schemas["MetadataRedacted"];
/**
 * Detail of an annotation: what became known about an entity besides a
 * decision about it (where it matched, its language, its coreference cluster,
 * a mark resolved to the span it covers).
 */
export type MetadataAnnotated = Schemas["MetadataAnnotated"];
/**
 * Several detections of the same finding were fused into this one entity,
 * located at the span that covers them all.
 */
export type MetadataFused = Schemas["MetadataFused"];
/**
 * A reviewer's inclusion: an entity detection missed (a false negative). It
 * starts the entity's trail and is redacted like any detected one.
 */
export type MetadataIncluded = Schemas["MetadataIncluded"];
/**
 * Detail of a flagged item: hidden content (a metadata field, a comment, an
 * author, a tracked deletion) its format names and that was made a redaction
 * subject at `location`, with its kind in `content`.
 */
export type MetadataFlagged = Schemas["MetadataFlagged"];
/** A context keyword near the entity lifted its confidence. */
export type MetadataRefined = Schemas["MetadataRefined"];
