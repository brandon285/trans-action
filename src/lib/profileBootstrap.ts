import { supabase } from "@/lib/supabaseClient";
import { useAuthStore } from "../authStore";
import { parseSupabaseError } from "./supabaseErrorUtils";

export async function ensureProfile(): Promise<{ ok: boolean; error?: string }> {
  const { user } = useAuthStore.getState();
  if (!user) return { ok: false, error: "No user session" };
  // Check if profile exists
  const { data, error } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .single();
  if (data && data.id) return { ok: true };
  if (error && error.code !== "PGRST116") return { ok: false, error: parseSupabaseError(error, "ensureProfile:select") };
  // Do NOT create profiles here; profiles must be created by the auth bootstrap only.
  return { ok: false, error: "Profile does not exist" };
}
