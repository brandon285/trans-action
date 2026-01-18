import { useState, useRef, useEffect } from "react";
import { useMessages } from "./useMessages";
import { supabase } from "@/lib/supabaseClient";
import { parseSupabaseError } from "../lib/supabaseErrorUtils";
const DEBUG = import.meta.env.DEV;
import { ErrorBoundary } from "../ui/ErrorBoundary";
import { useModeStore } from "../modes/modeStore";
import { modeConfig } from "../config/modeConfig";
import Modal from "../ui/Modal";
import { hasUserAcceptedModeConsent } from "../lib/hasUserAcceptedModeConsent";
import { ModeOverlay } from "../ui/ModeOverlay";
import { hasAcknowledgedOverlay, acknowledgeOverlay } from "../lib/modeOverlayUtils";

// Component wrapper: MessagesView is a 1:1 conversation view
export function MessagesView({ conversationId, userId }: { conversationId: string; userId: string }) {


  // Assume otherUserId is the other participant in the conversation (not the current user)
  // For 1:1, this should be passed in or derived. For now, try to infer from messages after load.
  const [otherUserId, setOtherUserId] = useState<string | undefined>(undefined);
  const { messages, blocked, loading: messagesLoading, error: messagesError } = useMessages(conversationId, otherUserId);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastSendRef = useRef<number>(0);

  // Optimistic send state
  type PendingMessage = {
    id: string;
    conversation_id: string;
    sender_id: string;
    content: string;
    created_at: string;
    status: 'sending' | 'failed';
  };
  const [pendingMessages, setPendingMessages] = useState<PendingMessage[]>([]);

  // Typing indicator (local-only)
  const [typing, setTyping] = useState(false);
  const typingTimerRef = useRef<number | null>(null);
  const mode = useModeStore((s) => s.mode);
  const [consentChecked, setConsentChecked] = useState(false);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [consentLoading, setConsentLoading] = useState(false);

  // Overlay state
  const [overlayChecked, setOverlayChecked] = useState(false);
  const [overlayAcknowledged, setOverlayAcknowledged] = useState(false);
  const [_overlayLoading, setOverlayLoading] = useState(false);

  // Overlay check on mount or mode change
  useEffect(() => {
    let mounted = true;
    async function checkOverlay() {
      setOverlayLoading(true);
      if (!mode) {
        setOverlayChecked(true);
        setOverlayAcknowledged(true);
        setOverlayLoading(false);
        return;
      }
      const acknowledged = await hasAcknowledgedOverlay(mode);
      if (mounted) {
        setOverlayChecked(true);
        setOverlayAcknowledged(acknowledged);
        setOverlayLoading(false);
      }
    }
    checkOverlay();
    return () => { mounted = false; };
  }, [mode]);

  // Consent check on mount or mode change
  useEffect(() => {
    let mounted = true;
    async function checkConsent() {
      setConsentLoading(true);
      if (!userId || !mode) {
        setConsentChecked(true);
        setConsentAccepted(true);
        setConsentLoading(false);
        return;
      }
      const required = modeConfig[mode]?.consent?.required;
      if (!required) {
        setConsentChecked(true);
        setConsentAccepted(true);
        setConsentLoading(false);
        return;
      }
      const accepted = await hasUserAcceptedModeConsent(userId, mode);
      if (mounted) {
        setConsentChecked(true);
        setConsentAccepted(accepted);
        setConsentLoading(false);
      }
    }
    checkConsent();
    return () => { mounted = false; };
  }, [userId, mode]);
  // Overlay acknowledge handler
  async function handleOverlayAcknowledge() {
    if (!mode) return;
    setOverlayLoading(true);
    await acknowledgeOverlay(mode);
    setOverlayAcknowledged(true);
    setOverlayLoading(false);
  }

  async function handleAcceptConsent() {
    if (!userId || !mode) return;
    setConsentLoading(true);
    const { error } = await supabase
      .from("user_mode_consent")
      .insert([{ user_id: userId, mode }]);
    if (!error) {
      setConsentAccepted(true);
    } else {
      setError("Failed to record consent. Please try again.");
    }
    setConsentLoading(false);
  }

  // Throttle: 1 message per 2 seconds
  async function sendMessage() {
    setError(null);
    if (blocked) {
      if (DEBUG) console.warn("Attempted to send message to blocked user");
      return;
    }
    if (!input.trim()) return;
    if (!consentAccepted) {
      setError("You must accept the mode consent before messaging.");
      return;
    }
    const now = Date.now();
    if (now - lastSendRef.current < 2000) {
      setError("You're sending messages too quickly. Please wait.");
      return;
    }

    // Optimistic message
    const localId = `local-${Date.now()}`;
    const localMsg: PendingMessage = {
      id: localId,
      conversation_id: conversationId,
      sender_id: userId,
      content: input.trim(),
      created_at: new Date().toISOString(),
      status: 'sending',
    };
    setPendingMessages((p) => [...p, localMsg]);

    setSending(true);
    lastSendRef.current = now;

    const messageContent = input.trim();
    if (DEBUG) console.debug('[MessagesView] sendMessage payload', { conversationId, sender_id: userId, content: messageContent });
    setInput("");
    // send to backend
    const { error: supaError } = await supabase
      .from("messages")
      .insert([{ conversation_id: conversationId, sender_id: userId, content: messageContent }]);
    if (DEBUG && !supaError) console.log('[MessagesView] sendMessage succeeded', { conversationId, sender_id: userId });
    if (supaError) {
      // mark failed
      setPendingMessages((prev) => prev.map(m => m.id === localId ? { ...m, status: 'failed' } : m));
      // Prevent retry storm: block further sends for 5 seconds on 429
          const status = supaError && typeof (supaError as any).status === 'number' ? (supaError as any).status : undefined;
      if (status === 429) {
        lastSendRef.current = Date.now() + 5000;
      }
      // Only show error if not already shown (no alert spam)
      const parsed = parseSupabaseError(supaError, "sendMessage") ?? null;
      setError((prev) => prev === parsed ? prev : parsed);
      setSending(false);
      return;
    }

    // On success, remove local pending message (server will also add real message via realtime)
    setPendingMessages((prev) => prev.filter(m => m.id !== localId));
    setSending(false);
  }

  function retrySend(localId: string) {
    const msg = pendingMessages.find((m) => m.id === localId);
    if (!msg) return;
    // set to sending
    setPendingMessages((prev) => prev.map(m => m.id === localId ? { ...m, status: 'sending' } : m));
    (async () => {
      const { error: supaError } = await supabase
        .from("messages")
        .insert([{ conversation_id: msg.conversation_id, sender_id: msg.sender_id, content: msg.content }]);
      if (supaError) {
        setPendingMessages((prev) => prev.map(m => m.id === localId ? { ...m, status: 'failed' } : m));
        setError(parseSupabaseError(supaError, "retrySend") ?? null);
        return;
      }
      setPendingMessages((prev) => prev.filter(m => m.id !== localId));
    })();
  }

  // Infer otherUserId for 1:1 conversations (if not set)
  useEffect(() => {
    if (!otherUserId && messages.length > 0) {
      const candidate = messages.find((m) => m.sender_id !== userId);
      if (candidate) {
        // Defer to avoid setState inside effect
        setTimeout(() => setOtherUserId(candidate.sender_id), 0);
      }
    }
  }, [messages, otherUserId, userId]);

  return (
    <ErrorBoundary fallback={<div>Messages failed to load. Try reloading.</div>}>
      <div>
        {/* Overlay gating: blocks all interaction until acknowledged */}
        {overlayChecked && !overlayAcknowledged && mode && (
          <ModeOverlay
            text={modeConfig[mode]?.overlays?.preInteractionText || "Please acknowledge before continuing."}
            onAcknowledge={handleOverlayAcknowledge}
          />
        )}
        {/* Consent gating: blocks interaction until accepted */}
        <Modal open={consentChecked && !consentAccepted && overlayAcknowledged} onClose={() => {}}>
          <div style={{ padding: 8 }}>
            <h3>Consent Required</h3>
            <p>{mode && modeConfig[mode]?.consent?.consentText}</p>
            <button onClick={handleAcceptConsent} disabled={consentLoading}>
              {consentLoading ? "Processing..." : "I Accept"}
            </button>
          </div>
        </Modal>
        <div style={{ minHeight: 200, border: "1px solid #eee", marginBottom: 8, padding: 8, opacity: consentAccepted && overlayAcknowledged ? 1 : 0.5 }}>
          {messagesLoading ? (
            <div>Loading messages...</div>
          ) : messagesError ? (
            <div style={{ color: 'red' }}>Something went wrong loading messages.</div>
          ) : messages.length === 0 && pendingMessages.length === 0 ? (
            <div>No messages yet.</div>
          ) : (
            <>
              {messages.map((msg) => (
                <div key={msg.id} style={{ marginBottom: 4, color: msg.sender_id === userId ? "#1976d2" : undefined }}>
                  <b>{msg.sender_id === userId ? "You" : msg.sender_id}:</b> {msg.content}
                </div>
              ))}
              {pendingMessages.map((pm) => (
                <div key={pm.id} style={{ marginBottom: 4, opacity: pm.status === 'sending' ? 0.7 : 1 }}>
                  <b>{pm.sender_id === userId ? "You" : pm.sender_id}:</b> {pm.content}
                  <span style={{ fontSize: 12, color: pm.status === 'failed' ? 'red' : '#666', marginLeft: 8 }}>
                    {pm.status === 'sending' ? 'Sending...' : 'Failed. Click to retry.'}
                  </span>
                  {pm.status === 'failed' && (
                    <button onClick={() => retrySend(pm.id)} style={{ marginLeft: 8 }}>Retry</button>
                  )}
                </div>
              ))}
            </>
          )}
        </div>
        {error && <div style={{ color: 'red', marginBottom: 8 }}>{error}</div>}
        <input
          value={input}
          onChange={e => {
            setInput(e.target.value);
            // typing indicator (local-only)
            setTyping(true);
            if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
            typingTimerRef.current = window.setTimeout(() => setTyping(false), 1200);
          }}
          placeholder="Type a message..."
          style={{ width: "80%" }}
          disabled={sending || !consentAccepted || !overlayAcknowledged || blocked}
        />
        {typing && <div style={{ fontSize: 12, color: '#666', marginTop: 6 }}>Typing...</div>}
        <button onClick={sendMessage} disabled={sending || !input.trim() || !consentAccepted || !overlayAcknowledged || blocked}>Send</button>
      </div>
    </ErrorBoundary>
  );
}
