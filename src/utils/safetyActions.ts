import { supabase } from "../lib/supabaseClient";

// v4 expansion point: Advanced reporting categories for more granular safety reporting
// TODO: Extend ReportUserPayload with additional categories like 'spam', 'harassment', 'inappropriate_content', etc.
// interface AdvancedReportCategory {
//   id: string;
//   label: string;
//   requiresEvidence: boolean;
// }

// Helper to get current user id from Supabase v2
async function getCurrentUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user?.id) throw new Error("Not authenticated");
  return data.user.id;
}

// 1. Block user
export async function blockUser(blockedUserId: string): Promise<void> {
  const blockerId = await getCurrentUserId();
  // Supabase v2: upsert not needed, just catch unique violation
  const { error } = await supabase
    .from("user_blocks")
    .insert({ blocker_id: blockerId, blocked_id: blockedUserId });
  if (error && !error.message.includes("duplicate")) throw error;
}

// 2. Report user

export type ReportUserPayload = {
  reportedUserId: string;
  mode: string;
  category: string;
  description?: string;
};

export async function reportUser(payload: ReportUserPayload): Promise<void> {
  const reportingUserId = await getCurrentUserId();
  const { error } = await supabase
    .from("user_reports")
    .insert({
      reporting_user_id: reportingUserId,
      reported_user_id: payload.reportedUserId,
      mode: payload.mode,
      category: payload.category,
      description: payload.description || null,
    });
  if (error) throw error;
}

// 3. Check if either user has blocked the other
export async function isBlocked(userA: string, userB: string): Promise<boolean> {
  const { data, error } = await supabase
    .from("user_blocks")
    .select("id", { count: "exact", head: false })
    .or(`and(blocker_id.eq.${userA},blocked_id.eq.${userB}),and(blocker_id.eq.${userB},blocked_id.eq.${userA})`);
  if (error) throw error;
  return Array.isArray(data) && data.length > 0;
}
