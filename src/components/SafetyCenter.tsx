import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { modeConfig } from "../config/modeConfig";
import type { ModeKey } from "../config/modeConfig";
import Modal from "../ui/Modal";
import { supabase } from "../lib/supabaseClient";
import { useAuthStore } from "../authStore";
import { ErrorBoundary } from "../ui/ErrorBoundary";

const DEBUG = import.meta.env.DEV;

interface SafetyCenterProps {
  mode?: ModeKey;
  reportedUserId?: string;
  onBlocked?: () => void;
  onReported?: () => void;
  onReportSubmit?: (payload: any) => Promise<void>;
}

function SafetyCenter({
  mode,
  onBlocked,
  onReported,
  onReportSubmit,
}: SafetyCenterProps) {
  // 1. Read userId from query params
  const [searchParams] = useSearchParams();
  // Always use the full UUID from query params
  const targetUserId = searchParams.get("userId") || undefined;
  const [reportModal, setReportModal] = useState(false);
  const [category, setCategory] = useState("");
  const [freeText, setFreeText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [blocking, setBlocking] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [reported, setReported] = useState(false);
  // Confirmation messages (local UI-only state)
  const [blockConfirmation, setBlockConfirmation] = useState<string | null>(null);
  const [reportConfirmation, setReportConfirmation] = useState<string | null>(null);
  const blockTimerRef = React.useRef<number | null>(null);
  const reportTimerRef = React.useRef<number | null>(null);
  const { user } = useAuthStore();

  const safety = mode && modeConfig[mode] ? modeConfig[mode].safety : undefined;
  const displayName = mode && modeConfig[mode] ? modeConfig[mode].displayName : "";


  async function handleBlock() {
    if (!targetUserId || !user) return;
    if (blocked || blocking) return; // prevent duplicate submissions
    setBlocking(true);
    const blockPayload = { blocker_id: user.id, blocked_id: targetUserId };
    if (DEBUG) console.debug('[SafetyCenter] Block payload:', blockPayload);
    try {
      const { error } = await supabase
        .from("user_blocks")
        .insert(blockPayload);
      if (error && !error.message.includes("duplicate")) throw error;
      if (DEBUG) console.log('[SafetyCenter] Block insert succeeded', { blocker: user.id, blocked: targetUserId });
    } catch (e) {
      console.error("[SafetyCenter] Block error:", e);
      // Show a friendly local error
      setBlockConfirmation("Failed to block user");
      if (blockTimerRef.current) window.clearTimeout(blockTimerRef.current);
      blockTimerRef.current = window.setTimeout(() => setBlockConfirmation(null), 5000);
      setBlocking(false);
      return;
    }
    setBlocking(false);
    setBlocked(true);
    setBlockConfirmation("User blocked successfully");
    // Clear confirmation after 5s
    if (blockTimerRef.current) window.clearTimeout(blockTimerRef.current);
    blockTimerRef.current = window.setTimeout(() => setBlockConfirmation(null), 5000);
    onBlocked?.();
  }

  async function handleReport() {
    if (!targetUserId || !user) return;
    if (submitting || reported) return; // prevent duplicate submissions
    setSubmitting(true);
    const reportPayload = {
      reporting_user_id: user.id,
      reported_user_id: targetUserId,
      mode: mode || "",
      category: "harassment",
      description: null,
    };
    if (DEBUG) console.debug('[SafetyCenter] Report payload:', reportPayload);
    try {
      const { error } = await supabase
        .from("user_reports")
        .insert(reportPayload);
      if (error) throw error;
      if (onReportSubmit) await onReportSubmit(reportPayload);
      if (DEBUG) console.log('[SafetyCenter] Report submitted', { reporting: user.id, reported: targetUserId, mode });
    } catch (e) {
      console.error("[SafetyCenter] Report error:", e);
      setReportConfirmation("Failed to submit report");
      if (reportTimerRef.current) window.clearTimeout(reportTimerRef.current);
      reportTimerRef.current = window.setTimeout(() => setReportConfirmation(null), 5000);
      setSubmitting(false);
      return;
    }
    setSubmitting(false);
    setReported(true);
    setReportModal(false);
    setReportConfirmation("Report submitted");
    // Clear confirmation after 5s
    if (reportTimerRef.current) window.clearTimeout(reportTimerRef.current);
    reportTimerRef.current = window.setTimeout(() => setReportConfirmation(null), 5000);
    onReported?.();
    setBlocked(true);
  }

  if (!targetUserId) {
    return (
      <div style={{ padding: 24 }}>
        <h2>Safety Center</h2>
        <div style={{ color: '#888', fontStyle: 'italic' }}>No user selected</div>
        <button disabled>Block User</button>
        <button disabled>Report User</button>
      </div>
    );
  }
  if (!safety) {
    return (
      <div style={{ padding: 24 }}>
        <h2>Safety Center</h2>
        <div style={{ color: '#888', fontStyle: 'italic' }}>No mode selected or mode not found.</div>
      </div>
    );
  }

  // Clear confirmations when target changes or on unmount
  React.useEffect(() => {
    setBlockConfirmation(null);
    setReportConfirmation(null);
    return () => {
      if (blockTimerRef.current) window.clearTimeout(blockTimerRef.current);
      if (reportTimerRef.current) window.clearTimeout(reportTimerRef.current);
    };
  }, [targetUserId]);

  return (
    <ErrorBoundary fallback={<div>Safety center failed to load. Try again later.</div>}>
      <div style={{ padding: 24 }}>
        <h2>Safety Center ({displayName})</h2>
        {/* Only derive a display version for UI, never for data flow */}
        <div>Target User ID: {targetUserId ? `${targetUserId.slice(0, 4)}…${targetUserId.slice(-4)}` : ""}</div>
        <div style={{ marginBottom: 16 }}>
          <b>Safety Rules:</b>
          <ul>
            <li>Enforcement: {safety.enforcementLevel}</li>
            {safety.reportCategories.map((cat) => (
              <li key={cat}>{cat}</li>
            ))}
          </ul>
        </div>
        <button onClick={handleBlock} disabled={blocked || blocking} style={{ marginRight: 12 }}>
          {blocking ? "Blocking..." : blocked ? "User Blocked" : "Block User"}
        </button>
        <button onClick={() => setReportModal(true)} disabled={reported || submitting}>
          {reported ? "User Reported" : submitting ? "Reporting..." : "Report User"}
        </button>
        {/* Confirmation messages */}
        {blockConfirmation && (
          <div style={{ color: 'green', marginTop: 12 }} role="status" aria-live="polite" aria-atomic="true">{blockConfirmation}</div>
        )}
        {reportConfirmation && (
          <div style={{ color: 'green', marginTop: 8 }} role="status" aria-live="polite" aria-atomic="true">{reportConfirmation}</div>
        )}
        <Modal open={reportModal} onClose={() => setReportModal(false)}>
          <div style={{ padding: 8 }}>
            <h3>Report User</h3>
            <div>
              <label>Category:</label>
              <select value={category} onChange={e => setCategory(e.target.value)} disabled={submitting || reported}>
                <option value="">Select...</option>
                {safety.reportCategories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div style={{ marginTop: 8 }}>
              <label>Details (optional):</label>
              <textarea
                value={freeText}
                onChange={e => setFreeText(e.target.value)}
                rows={3}
                style={{ width: "100%" }}
                disabled={submitting || reported}
              />
            </div>
            <button
              onClick={handleReport}
              disabled={submitting || !category || reported}
              style={{ marginTop: 12 }}
            >
              {submitting ? "Submitting..." : "Submit Report"}
            </button>
          </div>
        </Modal>
        {(blocked || reported) && (
          <div style={{ color: "red", marginTop: 16 }}>
            You can no longer interact with this user.
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}

export { SafetyCenter };
