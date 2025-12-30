import React from "react";

interface ModeOverlayProps {
  text: string;
  onAcknowledge: () => void;
}

export const ModeOverlay: React.FC<ModeOverlayProps> = ({ text, onAcknowledge }) => {
  return (
    <div style={{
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
    }}>
      <div style={{
        background: "#fff",
        color: "#222",
        borderRadius: 12,
        padding: 32,
        maxWidth: 400,
        boxShadow: "0 4px 24px rgba(0,0,0,0.18)",
        textAlign: "center",
      }}>
        <div style={{ marginBottom: 24, fontSize: 18, fontWeight: 600 }}>{text}</div>
        <button onClick={onAcknowledge} style={{ padding: "10px 32px", fontWeight: 700, borderRadius: 8, background: "#1976d2", color: "#fff", border: "none", fontSize: 16 }}>
          Got it
        </button>
      </div>
    </div>
  );
};
