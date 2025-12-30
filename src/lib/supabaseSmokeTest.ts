export {};
// --- FILE CONTENT COMMENTED OUT FOR DEBUG ---
/*
// ...existing code...
*/
// Safety check-in files structurally stabilized
// Supabase backend integration smoke test
// Run this script in a dev environment with test credentials

import { supabase } from "@/lib/supabaseClient";
import { ensureProfile } from "./profileBootstrap";
const DEBUG = import.meta.env.DEV;
import { addSafetyCheckin } from "@/social/useSafetyCheckins";
import type { Message } from "../social/useMessages";
import type { RealtimePostgresChangesPayload } from "@supabase/supabase-js";

async function smokeTest(): Promise<void> {
  // 1. Auth login
  const email: string = `testuser+${Date.now()}@example.com`;
  const password = "TestPassword123!";
  const signUpRes = await supabase.auth.signUp({ email, password });
  if (signUpRes.error) throw new Error("Auth signUp failed: " + signUpRes.error.message);
  // Confirm email (simulate)
  // 2. Auth logout
  await supabase.auth.signOut();
  // 3. Auth login
  const signInRes = await supabase.auth.signInWithPassword({ email, password });
  if (signInRes.error) throw new Error("Auth signIn failed: " + signInRes.error.message);
  const user = signInRes.data.user;
  if (!user) throw new Error("No user after signIn");

  // 4. Profile bootstrap
  const profileResult: { ok: boolean; error?: string } = await ensureProfile();
  if (!profileResult.ok) throw new Error("Profile bootstrap failed: " + profileResult.error);

  // 5. RLS: try to read another user's profile (should fail)
  const { error: rlsError } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", "00000000-0000-0000-0000-000000000000")
    .single();
  if (!rlsError) throw new Error("RLS did not block unauthorized access");

  // 6. Messaging: send and receive
  const conversationId: string = `test-convo-${Date.now()}`;
  const { error: msgInsertError } = await supabase
    .from("messages")
    .insert([{ conversation_id: conversationId, sender_id: user.id, content: "Hello world!" }]);
  if (msgInsertError) throw new Error("Message insert failed: " + msgInsertError.message);
  const { data: messages } = await supabase
    .from("messages")
    .select("*")
    .eq("conversation_id", conversationId);
  if (!messages || !messages.length) throw new Error("Message not persisted");

  // 7. Safety check-in
  const checkinResult: { ok: boolean; error?: string } = await addSafetyCheckin({ profile_id: user.id, status: "ok" });
  if (!checkinResult.ok) throw new Error("Safety check-in failed: " + checkinResult.error);

  // 8. Realtime: subscribe to messages
  let realtimeReceived: boolean = false;
  const channel = supabase
    .channel(`messages:${conversationId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${conversationId}` },
      (payload: RealtimePostgresChangesPayload<Message>) => {
          if (payload.new && (payload.new as Message).content === "Hello world!" && (payload.new as Message).sender_id === user.id) {
          realtimeReceived = true;
        }
      }
    )
    .subscribe();
  // Insert another message to trigger realtime
  await supabase
    .from("messages")
    .insert([{ conversation_id: conversationId, sender_id: user.id, content: "Realtime test" }]);
  // Wait up to 2s for realtime
  await new Promise((resolve: (value: void) => void) => setTimeout(resolve, 2000));
  await supabase.removeChannel(channel);
  if (!realtimeReceived) throw new Error("Realtime message not received");

  // Success log
  // eslint-disable-next-line no-console
  if (DEBUG) console.log("Supabase backend integration verified");
}

smokeTest().catch((e) => {
  // eslint-disable-next-line no-console
  console.error("[SmokeTest] FAILED:", e);
  // In browser or Vite, just throw
  throw e;
});
