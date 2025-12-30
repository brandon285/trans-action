// ...existing code...
import { useTheme } from "../theme/useTheme";

import Button from "./Button";
import { useNavigate } from "react-router-dom";
import Card from "./Card";
import { useFeatureStore } from "../feature/featureStore";
import { useFeatureGate } from "../feature/useFeatureGate";
export default function SideDrawer({ open }: { open: boolean }) {
  const { colors, spacing, radius, zIndex } = useTheme();
  const features = useFeatureStore((s) => s.features);
  const safetyEnabled = useFeatureGate(features.safety);
  // Placeholder for check-in timer gating and first-meet safety logic
  const checkInTimerEnabled = safetyEnabled; // Replace with more granular flag if needed
  const firstMeetSafetyEnabled = features.safety === "guided";
  const navigate = useNavigate();
  return (
    <aside
      style={{
        position: "fixed",
        top: 0,
        left: open ? 0 : "-260px",
        width: 260,
        height: "100vh",
        background: colors.surface,
        color: colors.onSurface,
        boxShadow: open ? "2px 0 12px rgba(0,0,0,0.10)" : undefined,
        borderTopRightRadius: radius.lg,
        borderBottomRightRadius: radius.lg,
        transition: "left 0.3s cubic-bezier(.4,0,.2,1)",
        zIndex: zIndex.overlay,
        padding: spacing.lg,
        display: "flex",
        flexDirection: "column",
        gap: spacing.lg,
      }}
      aria-label="Side menu"
    >
      <Card style={{ boxShadow: "none", margin: 0, padding: spacing.md }}>
        <div
          style={{
            fontWeight: 700,
            fontSize: "1.2rem",
            marginBottom: spacing.sm,
          }}
        >
          Menu
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: spacing.sm,
          }}
        >
          <Button variant="secondary" aria-label="Settings">Settings</Button>
          <Button variant="secondary" aria-label="Education Center" onClick={() => navigate("/education")}>Education Center</Button>
          <Button variant="secondary" aria-label="Safety Center" onClick={() => navigate("/safety")}>Safety Center</Button>
          <Button variant="secondary" aria-label="Help">Help</Button>
        </div>
      </Card>
      <div style={{ flex: 1 }} />
      <Card
        style={{
          background: colors.accent,
          color: colors.onAccent,
          boxShadow: "none",
          margin: 0,
          padding: spacing.md,
          borderRadius: radius.lg,
          border: `2px solid ${colors.primary}`,
          fontWeight: 700,
          fontSize: 16,
          textAlign: "center",
        }}
      >
        Safety Center
        <div style={{ marginTop: spacing.md }}>
          {checkInTimerEnabled ? (
            <Button variant="primary">Check-In Timer</Button>
          ) : (
            <div style={{ fontSize: 13, color: colors.onAccent, opacity: 0.7 }}>Check-in unavailable</div>
          )}
        </div>
        {firstMeetSafetyEnabled && (
          <div style={{ marginTop: spacing.sm, fontSize: 13, color: colors.onAccent }}>
            First-meet safety defaults are active.
          </div>
        )}
        <div style={{ marginTop: spacing.md }}>
          <Button variant="accent">Emergency</Button>
        </div>
      </Card>
      <Button variant="accent">Logout</Button>
    </aside>
  );
// ...existing code...
}
