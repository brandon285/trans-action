import { useEffect, useState } from "react";
import { useInteractionBlock } from "../utils/useInteractionBlock";
// TODO: Replace with actual otherUserId (e.g., group owner or member id)
const OTHER_USER_ID = "other-user-id";
import { useModeStore } from "../modes/modeStore";
import { hasAcknowledgedOverlay, acknowledgeOverlay } from "../lib/modeOverlayUtils";
import { modeConfig } from "../config/modeConfig";
import { ModeOverlay } from "../ui/ModeOverlay";

// Placeholder mock data
const mockGroups = [
  { id: 1, name: "Hiking Buddies", members: 12 },
  { id: 2, name: "Book Club", members: 8 },
  { id: 3, name: "Foodies", members: 20 },
];

export const GroupsList = () => {
  const mode = useModeStore((s) => s.mode);
  const [overlayChecked, setOverlayChecked] = useState(false);
  const [overlayAcknowledged, setOverlayAcknowledged] = useState(false);
  const [_overlayLoading, setOverlayLoading] = useState(false);
  // Replace OTHER_USER_ID with actual group member/owner id as needed
  const blocked = useInteractionBlock(OTHER_USER_ID);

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

  if (blocked) {
    return (
      <section style={{ padding: 16, color: "#888", fontSize: 16 }}>
        This interaction is unavailable.
      </section>
    );
  }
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
      <h2>Groups</h2>
      <ul style={{ listStyle: "none", padding: 0 }}>
        {mockGroups.map((group) => (
          <li key={group.id} style={{ marginBottom: 8 }}>
            <strong>{group.name}</strong> ({group.members} members)
          </li>
        ))}
      </ul>
    </section>
  );
};
