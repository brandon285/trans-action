import { useEffect, useState, useRef } from "react";
import { hasAcknowledgedOverlay, acknowledgeOverlay } from "../lib/modeOverlayUtils";
import { ModeOverlay } from "../ui/ModeOverlay";
import { useNavigate } from "react-router-dom";
import ScreenContainer from "../ui/ScreenContainer";
import { useModeStore } from "../modes/modeStore";
import { useFeatureStore } from "../feature/featureStore";
import { PresenceFeed } from "./PresenceFeed";
import { TopicThreads } from "./TopicThreads";
import { EventsList } from "./EventsList";
import { modeConfig } from "../config/modeConfig";
import UpgradeModal from "@/components/UpgradeModal";
import { useIsPremium } from "@/hooks/useEntitlement";
const DEBUG = import.meta.env.DEV;

export default function VibeSocialHome() {
  const mode = useModeStore((s) => s.mode);
  const setMode = useModeStore((s) => s.setMode);
  const setFeatureMode = useFeatureStore((s) => s.setMode);
  const features = useFeatureStore((s) => s.features);
  const navigate = useNavigate();
  const [intent, setIntent] = useState<string | null>(null);
  const [transitioned, setTransitioned] = useState<"cuffing" | "thirst" | null>(null);
  // Overlay state
  const [overlayChecked, setOverlayChecked] = useState(false);
  const [overlayAcknowledged, setOverlayAcknowledged] = useState(false);
  const [_overlayLoading, setOverlayLoading] = useState(false);
  // Overlay check on mount or mode change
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

  // Overlay acknowledge handler
  async function handleOverlayAcknowledge() {
    if (!mode) return;
    setOverlayLoading(true);
    await acknowledgeOverlay(mode);
    setOverlayAcknowledged(true);
    setOverlayLoading(false);
  }

  // Prevent back navigation into Vibe after transition
  useEffect(() => {
    if (mode !== "vibe" && transitioned) {
      // eslint-disable-next-line no-console
      if (DEBUG) {
        // eslint-disable-next-line no-console
        console.log(`Mode transition completed: Vibe → ${transitioned.charAt(0).toUpperCase() + transitioned.slice(1)}`);
      }
      // TEMP: Transition smoke test log
      // eslint-disable-next-line no-console
      if (DEBUG) {
        // eslint-disable-next-line no-console
        console.log("Vibe → Cuffing / Thirst transitions verified", { from: "vibe", to: transitioned });
      }
      setTransitioned(null);
      // Reset navigation stack to prevent back navigation
      navigate("/app", { replace: true });
    }
  }, [mode, transitioned, navigate]);

  useEffect(() => {
    if (mode !== "vibe" && !transitioned) {
      navigate("/app", { replace: true });
    }
    // TEMP: Smoke test log
    // eslint-disable-next-line no-console
    if (mode === "vibe") {
      if (DEBUG) {
        // eslint-disable-next-line no-console
        console.log("Vibe social UI verified", { mode, features });
      }
    }
  }, [mode, navigate, features, transitioned]);

  // Ensure we don't call setState synchronously inside effect — defer state updates
  useEffect(() => {
    if (mode !== "vibe" && transitioned) {
      setTimeout(() => setTransitioned(null), 0);
      // Reset navigation stack to prevent back navigation
      navigate("/app", { replace: true });
    }
  }, [mode, transitioned, navigate]);

  // Upgrade modal state
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  // Social feature gating
  const social = typeof features.social === "object" ? features.social : null;
  // Premium entitlement hook
  const isPremium = useIsPremium();
  // Intentionally keep a single upgradeOpen state (declared below)

  // Intent transition gate
  const clearIntentTimeout = useRef<number | null>(null);
  function handleIntentSelect(target: "cuffing" | "thirst") {
    setIntent(target);
    setMode(target);
    setFeatureMode(target); // Updates feature flags from MODE_FEATURES
    setTransitioned(target); // Mark transition for logging
    // Controlled routing to onboarding with source param
    navigate(`/onboarding?mode=${target}&source=vibe`, { replace: true });
    clearIntentTimeout.current = setTimeout(() => setIntent(null), 0);
  }
  useEffect(() => {
    return () => {
      if (clearIntentTimeout.current) clearTimeout(clearIntentTimeout.current);
    };
  }, []);

  // Render intent gate if user tries to leave Vibe
  if (mode === "vibe" && intent) {
    return (
      <ScreenContainer>
        <div>
          <div>
            Transitioning from Vibe to:{" "}
            <strong>{intent === "cuffing" ? "Cuffing" : "Thirst"}</strong>
          </div>
          <div>Intent selection stored for this session.</div>
        </div>
      </ScreenContainer>
    );
  }

  // Only render Vibe social UI if in Vibe mode and not transitioning
  if (mode !== "vibe") return null;

  // Overlay gating: blocks all interaction until acknowledged
  if (overlayChecked && !overlayAcknowledged && mode) {
    return (
      <ModeOverlay
        text={modeConfig[mode]?.overlays?.preInteractionText || "Please acknowledge before continuing."}
        onAcknowledge={handleOverlayAcknowledge}
      />
    );
  }

  return (
    <ScreenContainer>
      {/* Intent transition gate UI */}
      <div style={{ marginBottom: 24 }}>
        <div>
          If you want to explore a different connection, select an intent:
        </div>
        <button onClick={() => handleIntentSelect("cuffing")}>
          Explore a deeper connection
        </button>
        <button onClick={() => handleIntentSelect("thirst")}>
          Explore chemistry
        </button>
      </div>

      {/* Premium feature indicators (UI-only) */}
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
        <div style={{ color: '#666' }}>Some social features may be premium-only:</div>
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: 13 }}>Presence</span>
            <span style={{ fontSize: 12 }}><strong style={{ color: '#666' }}>—</strong></span>
            {!isPremium && <button onClick={() => setUpgradeOpen(true)} style={{ marginLeft: 8, background: 'transparent', border: '1px solid #ffb74d', color: '#ff9800', padding: '4px 8px', borderRadius: 8 }}>Upgrade</button>}
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: 13 }}>Events</span>
            {!isPremium && <button onClick={() => setUpgradeOpen(true)} style={{ marginLeft: 8, background: 'transparent', border: '1px solid #ffb74d', color: '#ff9800', padding: '4px 8px', borderRadius: 8 }}>Upgrade</button>}
          </div>
        </div>
      </div>

      {social?.temporaryPresence !== "off" && <PresenceFeed />}
      {social?.topics !== "off" && <TopicThreads />}
      {social?.events !== "off" && <EventsList />}

      <UpgradeModal open={upgradeOpen} onClose={() => setUpgradeOpen(false)} />
    </ScreenContainer>
  );
}
