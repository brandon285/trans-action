

import { useTheme } from "../theme/useTheme";
import { useFeatureStore } from "../feature/featureStore";
import { useModeStore } from "../modes/modeStore";
// ...existing code...
import { Suspense, lazy, useState } from "react";
const LazyPresenceFeed = lazy(() => import("../social/PresenceFeed").then(m => ({ default: m.PresenceFeed })));
const LazyGroupsList = lazy(() => import("../social/GroupsList").then(m => ({ default: m.GroupsList })));
const LazyEventsList = lazy(() => import("../social/EventsList").then(m => ({ default: m.EventsList })));
const LazyTopicThreads = lazy(() => import("../social/TopicThreads").then(m => ({ default: m.TopicThreads })));
// const LazyDatingOverlay = lazy(() => import("../ui/DatingOverlay").then(m => ({ default: m.DatingOverlay })));
const LazyMapsView = lazy(() => Promise.resolve({ default: () => <div>Maps loading...</div> }));
import Button from "../ui/Button";
import { useNavigate } from "react-router-dom";
import { useFeatureGate } from "../feature/useFeatureGate";
import SideDrawer from "../ui/SideDrawer";
import Card from "../ui/Card";
import BottomNav from "../ui/BottomNav";
import DebugPanel from "../dev/DebugPanel";
import { ErrorBoundary } from "../ui/ErrorBoundary";

export default function MainShell() {
  const { colors, spacing } = useTheme();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();
  const features = useFeatureStore((s) => s.features);
  const mode = useModeStore((s) => s.mode);
  const escalationState = features.escalation;
  const escalationEnabled = useFeatureGate(escalationState);
  // Social UI is only enabled if features.social is not 'off' (for Vibe mode, it's an object)
  const socialEnabled = typeof features.social === 'string' ? useFeatureGate(features.social) : true;
  let escalationMessage = null;
  if (escalationState === "off") {
    escalationMessage = (
      <div style={{ color: colors.onSurface, margin: spacing.lg }}>
        <strong>Escalation features are disabled.</strong>
        <div style={{ fontSize: 14, marginTop: 8 }}>
          You cannot schedule dates or meetups in this mode.
        </div>
      </div>
    );
  } else if (escalationState === "limited") {
    escalationMessage = (
      <div style={{ color: colors.onSurface, margin: spacing.lg }}>
        <strong>Escalation is limited.</strong>
        <div style={{ fontSize: 14, marginTop: 8 }}>
          Some escalation features may be unavailable.
        </div>
      </div>
    );
  } else if (escalationState === "guided") {
    escalationMessage = (
      <div style={{ color: colors.onSurface, margin: spacing.lg }}>
        <strong>Escalation is guided.</strong>
        <div style={{ fontSize: 14, marginTop: 8 }}>
          Please follow the guided steps to escalate.
        </div>
      </div>
    );
  }
  // Tab state: Home, Search, Profile, Vibe (if mode === "vibe")
  const [activeTab] = useState("Home");
  // Map nav label to content
  const renderTabContent = () => {
    if (activeTab === "Home") {
      return (
        <Card>
          <h1 style={{ marginBottom: spacing.lg }}>Main App Shell</h1>
          {escalationEnabled ? (
            <Button variant="primary">Primary Action</Button>
          ) : (
            escalationMessage
          )}
        </Card>
      );
    }
    if (activeTab === "Vibe" && mode === "vibe" && socialEnabled) {
      return (
        <div style={{ marginTop: spacing.xl }}>
          <ErrorBoundary fallback={<div>Social feed failed to load.</div>}>
            <Suspense fallback={<div />}> <LazyPresenceFeed /> </Suspense>
          </ErrorBoundary>
          <ErrorBoundary fallback={<div>Groups failed to load.</div>}>
            <Suspense fallback={<div />}> <LazyGroupsList /> </Suspense>
          </ErrorBoundary>
          <ErrorBoundary fallback={<div>Events failed to load.</div>}>
            <Suspense fallback={<div />}> <LazyEventsList /> </Suspense>
          </ErrorBoundary>
          <ErrorBoundary fallback={<div>Topics failed to load.</div>}>
            <Suspense fallback={<div />}> <LazyTopicThreads /> </Suspense>
          </ErrorBoundary>
        </div>
      );
    }
    if (activeTab === "Search") {
      return <div>Search (placeholder)</div>;
    }
    if (activeTab === "Profile") {
      return (
        <div>
          <div>Profile (placeholder)</div>
          <Button
            variant="secondary"
            aria-label="Safety Center"
            style={{ marginTop: 24 }}
            onClick={() => navigate("/safety")}
          >
            Safety
          </Button>
        </div>
      );
    }
    // Example: Maps tab
    if (activeTab === "Maps") {
      return <Suspense fallback={<div />}> <LazyMapsView /> </Suspense>;
    }
    return null;
  };

  // Only mount overlays when invoked (example, not globally mounted)
  // const [overlayOpen, setOverlayOpen] = useState(false);

  return (
    <div style={{ background: colors.background, minHeight: "100vh" }}>
      <Button
        style={{ position: "fixed", top: spacing.lg, left: spacing.lg, zIndex: 100 }}
        onClick={() => setDrawerOpen((v) => !v)}
      >
        Menu
      </Button>
      <SideDrawer open={drawerOpen} />
      <main style={{ padding: spacing.xl, textAlign: "center", maxWidth: 480, margin: "0 auto" }}>
        {renderTabContent()}
        {/* Example: Only mount DatingOverlay when overlayOpen is true */}
        {/* {overlayOpen && (
          <ErrorBoundary fallback={<div>Overlay failed to load.</div>}>
            <Suspense fallback={<div />}> <LazyDatingOverlay open={overlayOpen} onClose={() => setOverlayOpen(false)} step={0}>...</LazyDatingOverlay> </Suspense>
          </ErrorBoundary>
        )} */}
      </main>
      <BottomNav />
      {/* DEV-ONLY: DebugPanel, remove for production */}
      <DebugPanel />
    </div>
  );
}
