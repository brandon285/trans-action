export {};
// --- FILE CONTENT COMMENTED OUT FOR DEBUG ---
/*
// ...existing code...
*/
// Safety check-in files structurally stabilized

// 1. Imports
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { parseSupabaseError } from "../lib/supabaseErrorUtils";

// 2. Type / interface declarations

/**
 * Row shape for the 'safety_checkins' Supabase table.
 */
export interface SafetyCheckinRow {
  id: string;
  profile_id: string;
  checkin_time: string;
  status: string;
  created_at: string;
  updated_at: string;
}

/**
 * Input for adding a safety checkin (insert shape).
 */
export interface AddSafetyCheckinInput {
  profile_id: string;
  status: string;
  checkin_time?: string;
}

/**
 * Payload for Supabase realtime events on safety_checkins.
 */
export interface RealtimeCheckinPayload {
  eventType: string;
  new?: SafetyCheckinRow;
  old?: SafetyCheckinRow;
}

// For backward compatibility, alias SafetyCheckin to SafetyCheckinRow
export type SafetyCheckin = SafetyCheckinRow;

// 3. Hook function implementation
export function useSafetyCheckins(profileId: string) {
  const [checkins, setCheckins] = useState<SafetyCheckinRow[]>([]);

  // Load from localStorage for offline support
  useEffect(() => {
    const cached = localStorage.getItem(`safety_checkins:${profileId}`);
    if (cached) setCheckins(JSON.parse(cached));
  }, [profileId]);

  useEffect(() => {
    let active = true;
    // Initial fetch
    supabase
      .from("safety_checkins")
      .select("*")
      .eq("profile_id", profileId)
      .order("checkin_time", { ascending: false })
      .then(({ data }) => {
        if (active && data) {
          setCheckins(data as SafetyCheckinRow[]);
          localStorage.setItem(`safety_checkins:${profileId}` , JSON.stringify(data));
        }
      });
    // Subscribe to realtime updates
    const channel = supabase
      .channel(`safety_checkins:${profileId}`)
      .on(
        'postgres_changes' as any,
        {
          event: '*',
          schema: 'public',
          table: 'safety_checkins',
          filter: `profile_id=eq.${profileId}`,
        },
        (payload: {
          eventType: string;
          new?: SafetyCheckinRow;
          old?: SafetyCheckinRow;
        }) => {
          if (payload.new) {
            setCheckins((prev) => {
              let next = prev.filter(c => c.id !== payload.new?.id);
              if (payload.eventType !== 'DELETE') next = [payload.new!, ...next];
              localStorage.setItem(`safety_checkins:${profileId}`, JSON.stringify(next));
              return next;
            });
          }
        }
      )
      .subscribe();
    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [profileId]);

  // End of hook, return checkins
  return { checkins };
}
// 4. Named exports
export async function addSafetyCheckin(
  input: AddSafetyCheckinInput
): Promise<{ ok: true } | { ok: false; error: string }> {
  // Ensure checkin_time is set
  const payload: AddSafetyCheckinInput = {
    ...input,
    checkin_time: input.checkin_time ?? new Date().toISOString(),
  };
  const { error } = await supabase
    .from("safety_checkins")
    .insert([payload]);
  if (error) {
    const errMsg = parseSupabaseError(error, "addSafetyCheckin") ?? "Unknown error";
    return { ok: false, error: errMsg };
  }
  return { ok: true };
}
