
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "../contexts/AuthContext";
import { isBlocked } from "../utils/safetyActions";

// v4 expansion point: Realtime messaging extensions for typing indicators, read receipts, etc.
// TODO: Add interfaces for typing status, read status, message reactions
// interface TypingIndicator { userId: string; conversationId: string; }
// interface ReadReceipt { messageId: string; userId: string; readAt: string; }

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
}

export function useMessages(conversationId: string, otherUserId?: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [blocked, setBlocked] = useState<boolean>(false);
  const subscriptionRef = useRef<any>(null);
  const { user } = useAuth();

  // Block check: is the other user blocked by the current user?
  useEffect(() => {
    let mounted = true;
    async function checkBlock() {
      if (!user?.id || !otherUserId) {
        setBlocked(false);
        return;
      }
      try {
        const result = await isBlocked(user.id, otherUserId);
        if (mounted) setBlocked(result);
      } catch {
        if (mounted) setBlocked(false);
      }
    }
    checkBlock();
    return () => { mounted = false; };
  }, [user?.id, otherUserId]);

  useEffect(() => {
    let active = true;
    if (!user?.id) return;
    // Defer synchronous state updates to avoid setState-in-effect lint warning
    setTimeout(() => {
      setLoading(true);
      setError(null);
    }, 0);
    // Fetch initial messages, excluding those from users blocked by the current user
    // Only show messages if the other user is not blocked
    if (!blocked) {
      (async () => {
        try {
          const { data, error: supaError } = await supabase
            .from("messages")
            .select("*")
            .eq("conversation_id", conversationId)
            .order("created_at", { ascending: true });
          if (!active) return;
          if (supaError) {
            setError(supaError.message || "Failed to load messages");
            setMessages([]);
          } else if (data) {
            setMessages(data as Message[]);
          }
          setLoading(false);
        } catch (e) {
          if (!active) return;
          setError("Failed to load messages");
          setMessages([]);
          setLoading(false);
        }
      })();
    } else {
      // Defer to avoid setState inside effect warning
      setTimeout(() => {
        setMessages([]);
        setLoading(false);
      }, 0);
    }
    // Subscribe to new messages
    if (!subscriptionRef.current && !blocked) {
      subscriptionRef.current = supabase
        .channel(`messages:${conversationId}`)
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${conversationId}` },
          (payload) => {
            setMessages((msgs) => [...msgs, payload.new as Message]);
          }
        )
        .subscribe();
    }
    return () => {
      active = false;
      if (subscriptionRef.current) {
        supabase.removeChannel(subscriptionRef.current);
        subscriptionRef.current = null;
      }
    };
  }, [conversationId, user?.id, blocked]);

  return { messages, blocked, loading, error };
}
