import { useEffect, useState, useRef } from "react";
import { useModeStore } from "../modes/modeStore";
import { hasAcknowledgedOverlay, acknowledgeOverlay } from "../lib/modeOverlayUtils";
import { modeConfig } from "../config/modeConfig";
import { ModeOverlay } from "../ui/ModeOverlay";

// Mock users who are "open to chat"
const initialPresence = [
  { id: 1, name: "Alice", status: "Online" },
  { id: 2, name: "Bob", status: "Online" },
  { id: 3, name: "Charlie", status: "Online" },
];

export function PresenceFeed() {
  const [present, setPresent] = useState(initialPresence);
  const mode = useModeStore((s) => s.mode);
  const [overlayChecked, setOverlayChecked] = useState(false);
  const [overlayAcknowledged, setOverlayAcknowledged] = useState(false);
  const [_overlayLoading, setOverlayLoading] = useState(false);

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

  async function handleOverlayAcknowledge() {
    if (!mode) return;
    setOverlayLoading(true);
    await acknowledgeOverlay(mode);
    setOverlayAcknowledged(true);
    setOverlayLoading(false);
  }

  // Simulate temporary presence: users disappear after a timeout
  const timerRef = useRef<number | null>(null);
  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (present.length > 0 && mode === "vibe") {
      timerRef.current = setTimeout(() => {
        setPresent((prev) => prev.slice(1));
      }, 5000);
    }
    // If mode changes, clear presence immediately (defer to avoid setState-in-effect warning)
    if (mode !== "vibe") {
      setTimeout(() => setPresent([]), 0);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [present, mode]);

  useEffect(() => {
    // On unmount, clear presence and any timers
    return () => {
      setPresent([]);
    };
  }, []);

  if (overlayChecked && !overlayAcknowledged && mode) {
    return (
      <ModeOverlay
        text={modeConfig[mode]?.overlays?.preInteractionText || "Please acknowledge before continuing."}
        onAcknowledge={handleOverlayAcknowledge}
      />
    );
  }

  return (
    <section style={{ padding: 16 }}>
      <h2>Live Presence</h2>
      {present.length === 0 ? (
        <div>No users currently open to chat.</div>
      ) : (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {present.map((user) => (
            <li key={user.id} style={{ marginBottom: 8 }}>
              <strong>{user.name}</strong> is open to chat
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
