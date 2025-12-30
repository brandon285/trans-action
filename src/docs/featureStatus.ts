/**
 * v3 Feature Status - single source of truth
 * Last updated: 2025-12-27
 *
 * NOTE: This file is documentation-only (no runtime side-effects).
 */

export type FeatureStatus = "complete" | "partial" | "deferred";

export interface FeatureNote {
  status: FeatureStatus;
  notes: string;
}

export const FEATURE_STATUS: Record<string, FeatureNote> = {
  authentication: {
    status: "complete",
    notes:
      "Supabase-based authentication implemented (AuthProvider, useAuth, session hydration). Functional in-app; small lint warnings remain but do not block usage.",
  },
  profiles: {
    status: "partial",
    notes:
      "Profile creation and edit forms exist and are wired into onboarding (ProfileCreateForm/ProfileEditForm). Additional validation, completeness checks, and UX polish are pending.",
  },
  discovery: {
    status: "partial",
    notes:
      "Mode-driven discovery pages (Cuffing, Vibe) implemented with local browsing, block filtering and cycling. Server-driven pagination, ranking, and advanced discovery features are deferred.",
  },
  messaging: {
    status: "partial",
    notes:
      "Conversation list and MessagesView added with optimistic sends and a local typing indicator. Block enforcement is in place; read receipts, delivery guarantees, and scaling improvements are deferred.",
  },
  safetyCenter: {
    status: "partial",
    notes:
      "UI for blocking and reporting exists and writes to Supabase (local confirmations shown). Moderation panel is read-only; admin actions and schema/RLS changes are intentionally deferred.",
  },
  educationCenter: {
    status: "complete",
    notes:
      "Read-only education content per mode is implemented with fallback behavior; suitable for v3 read-only needs.",
  },
  onboarding: {
    status: "partial",
    notes:
      "Onboarding flow includes profile creation and step progression. Several steps and polish items remain for a finished experience.",
  },
  devTestHarness: {
    status: "partial",
    notes:
      "Developer tools present (DEBUG gating, canonical UUID fixes, ModerationPanel, CI + preflight). Lint cleanup and some admin actions remain to be completed.",
  },
};
