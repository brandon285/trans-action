import { supabase } from "./supabaseClient";
import type { ModeKey } from "../config/modeConfig";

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

export async function acceptModeConsent(userId: string, mode: ModeKey) {
  const { error } = await supabase
    .from("user_mode_consent")
    .insert([{ user_id: userId, mode }]);
  if (error) throw error;
  return true;
}
