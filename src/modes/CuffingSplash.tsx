import { useEffect, useState } from "react";

function CuffingSplash() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const timeout = setTimeout(() => setVisible(true), 10);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        minHeight: "100vh",
        minWidth: "100vw",
        background: "var(--bg-primary)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "38%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 420,
          height: 320,
          pointerEvents: "none",
          zIndex: 1,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(242,183,5,0.12) 0%, transparent 60%)",
            filter: "blur(2px)",
          }}
        />
      </div>
      <div
        style={{
          position: "relative",
          zIndex: 2,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          opacity: visible ? 1 : 0,
          transition: "opacity 260ms cubic-bezier(.4,0,.2,1)",
        }}
      >
        <div
          style={{
            fontSize: 38,
            fontWeight: 700,
            letterSpacing: 0.5,
            color: "var(--text-primary)",
            marginBottom: 12,
          }}
        >
          {/* Logo/wordmark placeholder */}
          Trans-Action
        </div>
        <div
          style={{
            fontSize: 16,
            color: "var(--text-secondary)",
            marginBottom: 6,
            fontWeight: 500,
          }}
        >
          Cuffing
        </div>
        <div
          style={{
            fontSize: 13,
            color: "var(--text-muted)",
            fontWeight: 400,
            marginTop: 2,
          }}
        >
          A slower space for connection
        </div>
      </div>
    </div>
  );
}

export default CuffingSplash;
