import { useState } from "react";

function ReflectSection() {
  const [reflection, setReflection] = useState("");
  return (
    <div
      style={{
        background: "transparent",
        borderRadius: 12,
        padding: "18px 0 0 0",
        maxWidth: 340,
        margin: "0 auto",
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: 15, color: "var(--text-muted)", fontWeight: 600, marginBottom: 4 }}>
        This space is here when you want it
      </div>
      <div style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 14, fontWeight: 400 }}>
        Some people use reflection to notice patterns over time. Nothing is required.
      </div>
      <textarea
        value={reflection}
        onChange={e => setReflection(e.target.value)}
        placeholder="Write a reflection..."
        style={{
          width: "100%",
          minHeight: 48,
          borderRadius: 8,
          border: "1px solid var(--border-subtle)",
          background: "rgba(255,255,255,0.04)",
          color: "var(--text-primary)",
          fontSize: 14,
          padding: "10px 12px",
          marginBottom: 0,
          resize: "vertical",
          outline: "none",
          fontWeight: 400,
        }}
      />
    </div>
  );
}

export default ReflectSection;
