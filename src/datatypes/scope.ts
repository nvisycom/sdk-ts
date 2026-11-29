import type { components } from "@/schema/api.js";

type Schemas = components["schemas"];

// Analysis scope and localization.
/** Caller-asserted scope shared across every payload of one analysis. */
export type ScopeMetadata = Schemas["ScopeMetadata"];
/** [ISO 3166-1] country, identified by its code. */
export type CountryCode = Schemas["CountryCode"];

// Languages a document is in are carried on the document context as bare BCP 47
// `LanguageTag`s (re-exported from `policy`), each an authoritative assertion.

/** Confidence score in the closed range `0.0..=1.0`. */
export type Confidence = Schemas["Confidence"];
