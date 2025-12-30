import React, { useState } from "react";
import { modeConfig } from "../config/modeConfig";
import type { ModeKey } from "../config/modeConfig";

interface ModeConsentModalProps {
  mode: ModeKey;
  onAccept: () => Promise<void>;
}

const modalStyle: React.CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100vw",
  height: "100vh",
  background: "rgba(0,0,0,0.7)",
  zIndex: 9999,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

const contentStyle: React.CSSProperties = {
  background: "#fff",
  color: "#222",
  borderRadius: 12,
  padding: 32,
  maxWidth: 400,
  boxShadow: "0 4px 24px rgba(0,0,0,0.18)",
  textAlign: "center",
};

export const ModeConsentModal: React.FC<ModeConsentModalProps> = ({ mode, onAccept }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAccept() {
    setLoading(true);
    setError(null);
    try {
      await onAccept();
    } catch (e: any) {
      setError(e?.message || "Failed to record consent.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={modalStyle}>
      <div style={contentStyle}>
        <div style={{ marginBottom: 24, fontSize: 18, fontWeight: 600 }}>
          {modeConfig[mode]?.consent?.consentText}
        </div>
        <button
          onClick={handleAccept}
          disabled={loading}
          style={{ padding: "10px 32px", fontWeight: 700, borderRadius: 8, background: "#1976d2", color: "#fff", border: "none", fontSize: 16 }}
        >
          {loading ? "Processing..." : "I Accept"}
        </button>
        {error && <div style={{ color: "red", marginTop: 16 }}>{error}</div>}
      </div>
    </div>
  );
};
