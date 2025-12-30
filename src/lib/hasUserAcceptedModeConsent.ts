import { supabase } from "./supabaseClient";
import type { ModeKey } from "../config/modeConfig";

/**
 * Checks if the user has accepted consent for a specific mode.
 * @param userId - The user's UUID
 * @param mode - The mode key
 * @returns true if consent exists, false otherwise
 */
export async function hasUserAcceptedModeConsent(userId: string, mode: ModeKey): Promise<boolean> {
  const { data, error } = await supabase
    .from("user_mode_consent")
    .select("id")
    .eq("user_id", userId)
    .eq("mode", mode)
    .maybeSingle();
  if (error) {
    // Optionally handle/log error
    return false;
  }
  return !!data;
}
