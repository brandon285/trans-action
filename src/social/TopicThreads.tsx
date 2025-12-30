import { useState, useEffect } from "react";
import { useModeStore } from "../modes/modeStore";
import { hasAcknowledgedOverlay, acknowledgeOverlay } from "../lib/modeOverlayUtils";
import { modeConfig } from "../config/modeConfig";
import { ModeOverlay } from "../ui/ModeOverlay";

// Mock topics
const mockThreads = [
  { id: 1, topic: "Best local cafes?", replies: 5 },
  { id: 2, topic: "Weekend plans", replies: 2 },
  { id: 3, topic: "Share your playlist!", replies: 7 },
];

export const TopicThreads: React.FC = () => {
  const [activeThread, setActiveThread] = useState<number | null>(null);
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

  if (overlayChecked && !overlayAcknowledged && mode) {
    return (
      <ModeOverlay
        text={modeConfig[mode]?.overlays?.preInteractionText || "Please acknowledge before continuing."}
        onAcknowledge={handleOverlayAcknowledge}
      />
    );
  }

  if (activeThread !== null) {
    const thread = mockThreads.find((t) => t.id === activeThread);
    return (
      <section style={{ padding: 16 }}>
        <button onClick={() => setActiveThread(null)} style={{ marginBottom: 12 }}>
          ← Back to Topics
        </button>
        <h2 style={{ marginBottom: 8 }}>{thread?.topic}</h2>
        <div style={{ color: '#666', marginBottom: 16 }}>
          (Thread view placeholder. Conversation here is casual, friendly, and low-pressure.)
        </div>
        <div style={{ fontStyle: 'italic', color: '#aaa' }}>
          Posting and replies coming soon.
        </div>
      </section>
    );
  }

  return (
    <section style={{ padding: 16 }}>
      <h2>Topics</h2>
      <ul style={{ listStyle: "none", padding: 0 }}>
        {mockThreads.map((thread) => (
          <li key={thread.id} style={{ marginBottom: 10 }}>
            <button
              onClick={() => setActiveThread(thread.id)}
              style={{
                background: '#f6f6f6',
                border: '1px solid #ddd',
                borderRadius: 8,
                padding: '10px 16px',
                width: '100%',
                textAlign: 'left',
                cursor: 'pointer',
                fontSize: 16,
              }}
            >
              <strong>{thread.topic}</strong> <span style={{ color: '#888', fontSize: 14 }}>({thread.replies} replies)</span>
            </button>
          </li>
        ))}
      </ul>
      <div style={{ color: '#888', fontSize: 13, marginTop: 12 }}>
        Join any topic—no pressure, just friendly chat.
      </div>
    </section>
  );
};
