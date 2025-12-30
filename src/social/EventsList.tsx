import { useEffect, useState } from "react";
import { useModeStore } from "../modes/modeStore";
import { hasAcknowledgedOverlay, acknowledgeOverlay } from "../lib/modeOverlayUtils";
import { modeConfig } from "../config/modeConfig";
import { ModeOverlay } from "../ui/ModeOverlay";

// Placeholder mock data
const mockEvents = [
  { id: 1, title: "Sunday Brunch", date: "2025-12-21" },
  { id: 2, title: "Yoga in the Park", date: "2025-12-22" },
  { id: 3, title: "Board Game Night", date: "2025-12-23" },
];

export function EventsList() {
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

  if (mode !== "vibe") return null;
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
      <h2>Upcoming Events</h2>
      <ul style={{ listStyle: "none", padding: 0 }}>
        {mockEvents.map((event) => (
          <li key={event.id} style={{ marginBottom: 8 }}>
            <strong>{event.title}</strong> — {event.date}
          </li>
        ))}
      </ul>
      <div style={{ color: "#888", fontSize: 13, marginTop: 12 }}>
        Events are informational only. RSVP coming soon.
      </div>
    </section>
  );
}
