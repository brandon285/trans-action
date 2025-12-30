import { supabase } from "../lib/supabaseClient";
import type { ModeKey } from "../config/modeConfig";

/**
 * Checks if the user has accepted consent for a specific mode.
 * @param userId - The user's UUID
 * @param mode - The mode key
 * @returns true if consent exists, false otherwise
 */
export async function hasAcceptedModeConsent(userId: string, mode: ModeKey): Promise<boolean> {
  const { data, error } = await supabase
    .from("user_mode_consent")
    .select("id")
    .eq("user_id", userId)
    .eq("mode", mode)
    .maybeSingle();
  if (error) return false;
  return !!data;
}

/**
 * Records consent for a user and mode. Handles duplicate gracefully.
 * @param userId - The user's UUID
 * @param mode - The mode key
 */
export async function recordModeConsent(userId: string, mode: ModeKey): Promise<void> {
  const { error } = await supabase
    .from("user_mode_consent")
    .insert([{ user_id: userId, mode }]);
  // Ignore unique constraint errors (duplicate consent)
  if (error && !error.message.includes("duplicate key")) {
    throw error;
  }
}
