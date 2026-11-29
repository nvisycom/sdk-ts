import type { components } from "@/schema/api.js";

type Schemas = components["schemas"];

/**
 * Aggregate analytics for a workspace: how its detections fare and what it
 * stores.
 */
export type WorkspaceAnalytics = Schemas["WorkspaceAnalytics"];

// Stored-document totals with a per-kind breakdown.
/** Storage totals across a workspace's live files. */
export type WorkspaceStorageAnalytics = Schemas["WorkspaceStorageAnalytics"];
/** One document `kind`'s share of a workspace's storage. */
export type WorkspaceStorageKindEntry = Schemas["WorkspaceStorageKindEntry"];

// Detection health: status mix, error rate, and durations.
/** Detection health for a workspace. */
export type WorkspaceDetectionAnalytics =
	Schemas["WorkspaceDetectionAnalytics"];
/** One status's share of a workspace's detections. */
export type WorkspaceDetectionStatusEntry =
	Schemas["WorkspaceDetectionStatusEntry"];

// Daily detection activity over a date window (`DateWindow`, in `export`).
/**
 * A workspace's daily detection activity over a window: one point per day,
 * dense (quiet days included with `detections: 0`), ready to plot as a
 * continuous series.
 */
export type WorkspaceDetectionTimeSeries =
	Schemas["WorkspaceDetectionTimeSeries"];
/** A single day of detection activity. */
export type WorkspaceDetectionDayEntry = Schemas["WorkspaceDetectionDayEntry"];
