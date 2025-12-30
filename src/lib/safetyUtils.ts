import { supabase } from "./supabaseClient";

export async function blockUser(blockerId: string, blockedId: string) {
  const { error } = await supabase
    .from("user_blocks")
    .insert([{ blocker_id: blockerId, blocked_id: blockedId }]);
  if (error) throw error;
  return true;
}

export interface ReportUserPayload {
  reporting_user_id: string;
  reported_user_id: string;
  mode: string;
  category: string;
  description?: string;
}

export async function reportUser(payload: ReportUserPayload) {
  const { error } = await supabase
    .from("user_reports")
    .insert([{ ...payload }]);
  if (error) throw error;
  return true;
}
