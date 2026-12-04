import type { components } from "@/schema/api.js";

type Schemas = components["schemas"];

// Redaction certificates: the tamper-evident record of what one anonymize run
// withheld from a document, the files it read and wrote, and the policies it
// ran under — plus the public verification of a certificate by its reference.

/** A SHA-256 digest, as 64 lowercase hex digits. */
export type Sha256 = Schemas["Sha256"];
/** 32 random bytes sealing a certificate's source digest, as 64 hex digits. */
export type Salt = Schemas["Salt"];

/**
 * A certificate's public reference, the eight-digit number printed on it.
 * Accepted on input either prefixed (`"CERT-01234567"`) or bare
 * (`"01234567"`) — a string, so leading zeroes are preserved. Responses
 * always write it with the `CERT-` prefix.
 */
export type CertificateReference = Schemas["CertificateReference"];

/**
 * The document-scoped certificate: what one anonymize withheld from a document,
 * the files it read and wrote, and the policies it ran under. Its `redaction`
 * holds the `Certificate` the applied report was read from.
 */
export type DocumentCertificate = Schemas["DocumentCertificate"];
/** What an applied report withheld, what it left visible, and why. */
export type Certificate = Schemas["Certificate"];

/** The file a certificate vouches for: the one anonymize read and the one it wrote. */
export type DocumentRecord = Schemas["DocumentRecord"];
/** One policy a certificate was issued under. */
export type PolicyRecord = Schemas["PolicyRecord"];

/** A finding the output hides, and the operator that hid it. */
export type Withheld = Schemas["Withheld"];
/** A finding the output leaves visible, and why it was not hidden. */
export type Disclosed = Schemas["Disclosed"];
/** Why a finding is left visible: suppressed, kept, or unmatched. */
export type Disclosure = Schemas["Disclosure"];

/** A reviewer's decision about one finding: what, by whom, and when. */
export type Decision = Schemas["Decision"];
/** What a reviewer decided about a finding, such as to suppress it. */
export type Action = Schemas["Action"];

/** Response type for verifying a certificate by its reference. */
export type CertificateVerification = Schemas["CertificateVerification"];
/** Response type for a redaction's certificate. */
export type WorkspaceRedactionCertificate =
	Schemas["WorkspaceRedactionCertificate"];
/**
 * One thing that happened to the file over its life, oldest first — uploaded,
 * detected, reviewed, redacted — as the certificate's PDF prints it. The
 * certificate itself does not record it.
 */
export type CertificateActivity = Schemas["CertificateActivity"];
/** What an account did to a redaction's file: uploaded, detected, or approved. */
export type CertificateAction = Schemas["CertificateAction"];
/** Where a redaction's release stands in its document's review. */
export type CertificateApproval = Schemas["CertificateApproval"];
/** The one status a certificate shows its reader. */
export type CertificateStatus = Schemas["CertificateStatus"];
