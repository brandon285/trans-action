import { ActionButton } from "../components/ui/ActionButton";
import { ModeConsentGate } from "../components/ModeConsentGate";
import { MODES } from "../config/modeConfig";
import { LoadingProfile } from "../components/ui/LoadingProfile";
import { EmptyState } from "../components/ui/EmptyState";

import { ModeHeader } from "../components/ModeHeader";
import PageHeader from "@/ui/PageHeader";
import { useEffect, useState, useRef } from "react";
import { useNavigate } from 'react-router-dom';
import CuffingMode from './CuffingMode';
import { hasAcknowledgedOverlay, acknowledgeOverlay } from "../lib/modeOverlayUtils";
import { CuffingProfileCard } from "./CuffingProfileCard";
import { InteractionButtons, DailyReflection } from "./CuffingParts";
import { ErrorBoundary } from "../ui/ErrorBoundary";
import { useModeStore } from "./modeStore";
import { modeConfig } from "../config/modeConfig";
import { ModeOverlay } from "../ui/ModeOverlay";
import { usePremium } from "../contexts/PremiumContext";
import { useAuth } from "../contexts/AuthContext";
import { isBlocked } from "../utils/safetyActions";




type CuffingInteraction = {
  profileId: string;
  decision: 'explore' | 'pass' | 'reflect';
  timestamp: string;
};

const mockProfiles = [
  {
    id: '1',
    name: 'Alex',
    pronouns: 'they/them',
    photo_url: '',
    cuffing_prompt: 'Something I’m intentionally working on right now…',
    cuffing_response: 'Learning how to slow down and be more present with people.'
  },
  {
    id: '2',
    name: 'Sam',
    pronouns: 'she/her',
    photo_url: '',
    cuffing_prompt: 'A value I’m exploring…',
    cuffing_response: 'Being more open to new experiences.'
  },
  {
    id: '3',
    name: 'Jordan',
    pronouns: 'he/him',
    photo_url: '',
    cuffing_prompt: 'What brings me joy…',
    cuffing_response: 'Spending quiet time with friends.'
  }
];


function CuffingPage() {
  const mode = useModeStore((s) => s.mode) || MODES.CUFFING;
  const [overlayChecked, setOverlayChecked] = useState(false);
  const [overlayAcknowledged, setOverlayAcknowledged] = useState(false);
  const [profileIdx, setProfileIdx] = useState(0);
  const [interactions, setInteractions] = useState<CuffingInteraction[]>([]);
  const [dailyExploreCount, setDailyExploreCount] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  // Reflection modal state
  const [showReflect, setShowReflect] = useState(false);
  const [reflectionText, setReflectionText] = useState('');
  const [savedReflection, setSavedReflection] = useState<string | null>(null);
  const premium = usePremium();
  const { user } = useAuth();

  // Overlay check and session interactions load
  useEffect(() => {
    let mounted = true;
    async function checkOverlay() {
      if (!mode) {
        setOverlayChecked(true);
        setOverlayAcknowledged(true);
        return;
      }

      // 1) Check for a local override (useful in DEV when RLS blocks writes)
      const localKey = `overlayAck:${mode}`;
      try {
        const local = localStorage.getItem(localKey);
        if (local === 'true') {
          if (mounted) {
            setOverlayChecked(true);
            setOverlayAcknowledged(true);
          }
          return;
        }
      } catch (e) {
        // ignore localStorage errors
      }

      // 2) Otherwise, check remote acknowledgement
      try {
        const acknowledged = await hasAcknowledgedOverlay(mode);
        if (mounted) {
          setOverlayChecked(true);
          setOverlayAcknowledged(acknowledged);
        }
      } catch (err) {
        // If DB returns errors such as 403, allow a DEV fallback by persisting a local override
        // so testers aren't blocked by RLS/policy issues.
        // eslint-disable-next-line no-console
        console.debug('[CuffingPage] checkOverlay failed:', err);
        if (import.meta.env.DEV) {
          try { localStorage.setItem(localKey, 'true'); } catch (e) {}
          if (mounted) {
            setOverlayChecked(true);
            setOverlayAcknowledged(true);
          }
        } else if (mounted) {
          setOverlayChecked(true);
          setOverlayAcknowledged(false);
        }
      }
    }
    checkOverlay();
    // Load interactions
    const raw = sessionStorage.getItem('cuffing_interactions');
    let parsed: CuffingInteraction[] = [];
    if (raw) {
      try {
        parsed = JSON.parse(raw);
      } catch {}
    }
    // Filter to today only
    const today = new Date();
    today.setHours(0,0,0,0);
    const todayInteractions = parsed.filter(i => {
      const t = new Date(i.timestamp);
      return t >= today;
    });
    // Defer to avoid synchronous setState in effect
    setTimeout(() => {
      setInteractions(todayInteractions);
      setDailyExploreCount(todayInteractions.filter(i => i.decision === 'explore').length);
    }, 0);
    return () => { mounted = false; };
  }, [mode]);

  useEffect(() => {
    // Debug overlay flag changes
    // eslint-disable-next-line no-console
    console.debug('[CuffingPage] overlayChecked:', overlayChecked, 'overlayAcknowledged:', overlayAcknowledged);
  }, [overlayChecked, overlayAcknowledged]);

  // DEV: small status badge (never covers the UI)
  const DEVOverlayConfirmedBanner = import.meta.env.DEV ? (
    <div
      style={{
        position: 'fixed',
        bottom: 12,
        right: 12,
        zIndex: 9997,
        display: overlayAcknowledged ? 'block' : 'none',
        pointerEvents: 'auto',
      }}
    >
      <div
        style={{
          background: 'rgba(34,34,34,0.9)',
          color: '#fff',
          padding: '10px 12px',
          borderRadius: 10,
          boxShadow: '0 8px 40px rgba(0,0,0,0.6)',
          minWidth: 220,
        }}
      >
        <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
          DEV: Overlay acknowledged
        </div>
        <div style={{ fontSize: 12, opacity: 0.85 }}>
          checked: {String(overlayChecked)} | ack: {String(overlayAcknowledged)}
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <button
            onClick={() => { setOverlayAcknowledged(false); }}
            style={{ padding: '6px 10px', borderRadius: 8 }}
          >
            Recreate
          </button>
          <button
            onClick={() => {
              setUseNewCuffing(false);
              localStorage.setItem('useNewCuffing', 'false');
            }}
            style={{ padding: '6px 10px', borderRadius: 8 }}
          >
            Legacy
          </button>
        </div>
      </div>
    </div>
  ) : null;

  const acknowledgingRef = useRef(false);

  async function handleOverlayAcknowledge() {
    if (!mode) return;
    if (overlayAcknowledged) return; // already acknowledged
    if (acknowledgingRef.current) return; // in progress
    acknowledgingRef.current = true;
    // Optimistically set acknowledged to avoid duplicate requests and UI flicker
    setOverlayAcknowledged(true);
    try {
      await acknowledgeOverlay(mode);
    } catch (e) {
      // ignore; acknowledgeOverlay treats conflicts as success
      // eslint-disable-next-line no-console
      console.debug('[CuffingPage] acknowledgeOverlay error (ignored):', e);
    } finally {
      acknowledgingRef.current = false;
    }
  }

  // Persist to sessionStorage
  useEffect(() => {
    sessionStorage.setItem('cuffing_interactions', JSON.stringify(interactions));
  }, [interactions]);

  const [profilesList, setProfilesList] = useState<typeof mockProfiles>(mockProfiles); // discovery source, will be filtered to exclude blocked users
  const [discoveryLoading, setDiscoveryLoading] = useState<boolean>(false);
  const profile = profilesList[profileIdx] || null;
  const navigate = useNavigate();
  const [useNewCuffing, setUseNewCuffing] = useState<boolean>(() => {
    const env = import.meta.env.VITE_USE_NEW_CUFFING;
    if (typeof env !== 'undefined') return env === 'true';
    return true; // default to integrated new UI
  });

  useEffect(() => {
    const v = localStorage.getItem('useNewCuffing');
    if (v !== null) setUseNewCuffing(v === 'true');
  }, []);

  // Listen for DEV ack events from CuffingMode toolbar
  useEffect(() => {
    async function onDevAck(e: any) {
      try {
        // Accept any ack in DEV (detail may be missing or the mode name)
        const incoming = e?.detail;
        // eslint-disable-next-line no-console
        console.debug('[CuffingPage] Received dev ack event, detail:', incoming, 'current mode:', mode);
        if (!mode) return;
        if (typeof incoming === 'string' && incoming !== mode) {
          // Different mode — ignore
          // eslint-disable-next-line no-console
          console.debug('[CuffingPage] Dev ack ignored since detail does not match current mode');
          return;
        }

        // If we already acknowledged locally, skip
        if (overlayAcknowledged) {
          // eslint-disable-next-line no-console
          console.debug('[CuffingPage] already acknowledged locally; skipping persistence');
          return;
        }

        // Optimistically set local state to avoid duplicate network calls
        setOverlayAcknowledged(true);

        // If authenticated, persist ack to DB (fire-and-forget but catch errors)
        if (user) {
          try {
            const ok = await acknowledgeOverlay(mode);
            // eslint-disable-next-line no-console
            console.debug('[CuffingPage] acknowledgeOverlay result:', ok);
          } catch (e) {
            // eslint-disable-next-line no-console
            console.debug('[CuffingPage] acknowledgeOverlay failed (ignored):', e);
          }
        } else {
          // Not authenticated — we already set local state
          // eslint-disable-next-line no-console
          console.debug('[CuffingPage] Overlay acknowledged locally (unauthenticated) for', mode);
        }
      } catch (err) {
        // eslint-disable-next-line no-console
        console.debug('[CuffingPage] Error handling dev ack', err);
      }
    }
    window.addEventListener('dev:ack-overlay', onDevAck as EventListener);

    // DEV fallback helpers: force ack or toggle Cuffing UI from console
    if (import.meta.env.DEV) {
      (window as any).devForceOverlayAck = () => {
        // eslint-disable-next-line no-console
        console.debug('[CuffingPage] devForceOverlayAck called');
        setOverlayAcknowledged(true);
        setOverlayChecked(true);
      };
      (window as any).devToggleCuffingUI = (enable?: boolean) => {
        try { if (typeof enable === 'boolean') { localStorage.setItem('useNewCuffing', enable ? 'true' : 'false'); } else { localStorage.removeItem('useNewCuffing'); } } catch (e) {}
        // eslint-disable-next-line no-console
        console.debug('[CuffingPage] devToggleCuffingUI called, enable:', enable);
        window.location.reload();
      };
    }

    return () => {
      window.removeEventListener('dev:ack-overlay', onDevAck as EventListener);
      if (import.meta.env.DEV) {
        try { delete (window as any).devForceOverlayAck; delete (window as any).devToggleCuffingUI; } catch (e) {}
      }
    };
  }, [mode, user]);

  function handleReflect() {
    setShowReflect(true);
  }

  function handleReflectSave() {
    setSavedReflection(reflectionText);
    setShowReflect(false);
    setReflectionText('');
    setMessage('REFLECTION RECORDED');
  }

  // Discovery: browsing state
  const viewedSetRef = useRef<Set<string>>(new Set());
  const [allViewed, setAllViewed] = useState(false);
  // Refresh token to re-run discovery filter if user requests
  const [refreshToken, setRefreshToken] = useState(0);

  // Mark current profile as viewed when it changes (internal ref, not for rendering)
  useEffect(() => {
    if (profile?.id) {
      const next = new Set(viewedSetRef.current);
      next.add(profile.id);
      viewedSetRef.current = next;
      if (next.size >= profilesList.length) {
        // Defer to avoid synchronous setState in effect
        setTimeout(() => setAllViewed(true), 0);
      }
    }
  }, [profile?.id, profilesList.length]);

  // Filter out blocked users from the profiles list
  useEffect(() => {
    let mounted = true;
    async function filterBlocked() {
      setDiscoveryLoading(true);
      const currentUserId = user?.id;
      if (!currentUserId) {
        // If no authenticated user, keep mock list
        if (mounted) {
          setProfilesList(mockProfiles);
          setDiscoveryLoading(false);
        }
        return;
      }
      const filtered = [] as typeof mockProfiles;
      for (const p of mockProfiles) {
        // Skip invalid UUID check for mock ids (non-36 chars)
        if (!p.id || p.id.length !== 36) {
          filtered.push(p);
          continue;
        }
        try {
          const blocked = await isBlocked(currentUserId, p.id);
          if (!blocked) filtered.push(p);
        } catch {
          // On error, include the profile to avoid blocking UX
          filtered.push(p);
        }
      }
      if (mounted) {
        setProfilesList(filtered);
        // Reset index if out of range
        setProfileIdx((idx) => Math.min(idx, Math.max(0, filtered.length - 1)));
        setDiscoveryLoading(false);
      }
    }
    filterBlocked();
    return () => { mounted = false; };
  }, [refreshToken, user?.id]);



  function handleReflectCancel() {
    setShowReflect(false);
    setReflectionText('');
  }



  function handleNext() {
    if (!profile) return;
    if (profileIdx + 1 >= profilesList.length) {
      setAllViewed(true);
      return;
    }
    setProfileIdx((idx) => idx + 1);
    setMessage(null);
  }

  function handlePrev() {
    if (!profile) return;
    if (profileIdx === 0) return;
    setProfileIdx((idx) => idx - 1);
    setAllViewed(false);
    setMessage(null);
  }

  function handleExplore() {
    if (!profile) return;
    if (dailyExploreCount >= 3) {
      setMessage("You've reached today's connections");
      return;
    }
    const newInteraction: CuffingInteraction = {
      profileId: profile.id,
      decision: 'explore',
      timestamp: new Date().toISOString()
    };
    setInteractions(prev => [...prev, newInteraction]);
    setDailyExploreCount(c => c + 1);
    // Move to next profile in the current filtered list. If at end, mark all viewed instead of cycling.
    if (profileIdx + 1 >= profilesList.length) {
      setAllViewed(true);
    } else {
      setProfileIdx((idx) => idx + 1);
    }
    setMessage(null);
  }

  function handlePass() {
    if (!profile) return;
    const newInteraction: CuffingInteraction = {
      profileId: profile.id,
      decision: 'pass',
      timestamp: new Date().toISOString()
    };
    setInteractions(prev => [...prev, newInteraction]);
    if (profileIdx + 1 >= profilesList.length) {
      setAllViewed(true);
    } else {
      setProfileIdx((idx) => idx + 1);
    }
    setMessage(null);
  }

  // Button handler for InteractionButtons
  function handleInteract(action: string) {
    if (action === 'explore') {
      handleExplore();
    } else if (action === 'pass') {
      handlePass();
    }
  }






  if (useNewCuffing) {
    console.log('[CuffingPage] NEW CUFFING BRANCH ACTIVE', { useNewCuffing });
    return (
      <ErrorBoundary fallback={<div>Discovery failed to load. Try reloading the page.</div>}>
        <ModeConsentGate mode={mode}>
          <div style={{ position: 'relative', minHeight: '100vh', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
            {DEVOverlayConfirmedBanner}
            {/* Overlay gating: blocks all interaction until acknowledged */}
            {overlayChecked && !overlayAcknowledged && mode && (
              <ModeOverlay
                text={modeConfig[mode].overlays.preInteractionText}
                onAcknowledge={handleOverlayAcknowledge}
              />
            )}

            {/* Premium banners */}
            {premium.enabled && (
              <div style={{ position: 'absolute', top: 12, right: 24, zIndex: 2, background: '#ffe082', color: '#222', borderRadius: 8, padding: '6px 16px', fontWeight: 700, fontSize: 14 }}>
                Premium Enabled
              </div>
            )}
            {premium.entitlements.length > 0 && (
              <div style={{ position: 'absolute', top: 44, right: 24, zIndex: 2, background: '#fffde7', color: '#222', borderRadius: 8, padding: '6px 16px', fontWeight: 500, fontSize: 13 }}>
                Entitlements: {premium.entitlements.join(", ")}
              </div>
            )}

            <div style={{ position: 'relative', zIndex: 1 }}>
              <ModeHeader />
              <div style={{ position: 'relative' }}>
                <div
                  style={{
                    border: '2px solid hotpink',
                    minHeight: '60vh',
                    margin: '16px',
                    padding: '16px',
                    background: 'rgba(255,0,255,0.06)',
                    color: '#E8ECFF',
                  }}
                >
                  <div style={{ marginBottom: 12, fontWeight: 700 }}>
                    CUFFINGMODE WRAPPER (if you see this, the page is painting)
                  </div>

                  <CuffingMode onNavigate={(r) => navigate(r)} />
                </div>

                {import.meta.env.DEV && (
                  <div style={{ position: 'absolute', top: 12, right: 12 }}>
                    <button className="text-sm text-amber-300 underline" onClick={() => { setUseNewCuffing(false); localStorage.setItem('useNewCuffing', 'false'); }}>Switch to legacy Cuffing</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </ModeConsentGate>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary fallback={<div>Discovery failed to load. Try reloading the page.</div>}>
      <ModeConsentGate mode={mode}>
        <div style={{ position: 'relative', minHeight: '100vh', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
          {DEVOverlayConfirmedBanner}
          {/* Overlay gating: blocks all interaction until acknowledged */}
          {overlayChecked && !overlayAcknowledged && mode && (
            <ModeOverlay
              text={modeConfig[mode].overlays.preInteractionText}
              onAcknowledge={handleOverlayAcknowledge}
            />
          )}
          {premium.enabled && (
          <div style={{ position: 'absolute', top: 12, right: 24, zIndex: 2, background: '#ffe082', color: '#222', borderRadius: 8, padding: '6px 16px', fontWeight: 700, fontSize: 14 }}>
            Premium Enabled
          </div>
        )}
        {premium.entitlements.length > 0 && (
          <div style={{ position: 'absolute', top: 44, right: 24, zIndex: 2, background: '#fffde7', color: '#222', borderRadius: 8, padding: '6px 16px', fontWeight: 500, fontSize: 13 }}>
            Entitlements: {premium.entitlements.join(", ")}
          </div>
        )}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[480px] h-[480px] rounded-full blur-3xl bg-[rgba(242,183,5,0.12)]" />
        </div>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <ModeHeader />

          {/* DEV toolbar: quick toggles for testing */}
          {import.meta.env.DEV && (
            <div style={{ position: 'fixed', top: 12, left: 12, zIndex: 9999, display: 'flex', gap: 8, background: 'rgba(0,0,0,0.5)', padding: 6, borderRadius: 8 }}>
              <button
                onClick={() => {
                  setUseNewCuffing((v) => {
                    const nv = !v;
                    try { localStorage.setItem('useNewCuffing', nv ? 'true' : 'false'); } catch (e) {}
                    return nv;
                  });
                }}
                className="text-xs px-2 py-1 rounded"
                style={{ background: 'rgba(255,170,0,0.08)', color: 'var(--text-primary)', border: '1px solid rgba(255,170,0,0.12)' }}
              >
                {useNewCuffing ? 'Switch to legacy' : 'Switch to new Cuffing'}
              </button>

              {!overlayAcknowledged && mode && (
                <button
                  onClick={async () => {
                    try {
                      // If not authenticated, acknowledge locally so DEV testing can proceed
                      if (!user) {
                        // eslint-disable-next-line no-console
                        console.debug('[DEV] Acknowledging overlay locally (unauthenticated)');
                        setOverlayAcknowledged(true);
                        return;
                      }
                      const ok = await acknowledgeOverlay(mode);
                      if (ok) setOverlayAcknowledged(true);
                      else console.debug('[DEV] acknowledgeOverlay returned false');
                    } catch (e) {
                      // eslint-disable-next-line no-console
                      console.debug('[DEV] acknowledgeOverlay failed', e);
                    }
                  }}
                  className="text-xs px-2 py-1 rounded"
                  style={{ background: 'rgba(255,0,255,0.06)', color: 'var(--text-primary)', border: '1px solid rgba(255,0,255,0.08)' }}
                >
                  ACK OVERLAY
                </button>
              )}

              {mode && (
                <button
                  onClick={async () => {
                    try {
                      try { localStorage.setItem(`overlayAck:${mode}`, 'true'); } catch (e) {}
                      setOverlayAcknowledged(true);
                      setOverlayChecked(true);
                      if (user) {
                        try { await acknowledgeOverlay(mode); } catch (e) { console.debug('[DEV] acknowledgeOverlay failed (ignored)', e); }
                      }
                    } catch (e) {}
                  }}
                  className="text-xs px-2 py-1 rounded"
                  style={{ background: 'rgba(0,200,120,0.06)', color: 'var(--text-primary)', border: '1px solid rgba(0,200,120,0.08)' }}
                >
                  Ignore overlay (persist)
                </button>
              )}

              <div style={{ alignSelf: 'center', fontSize: 12, opacity: 0.9, color: 'var(--text-muted)' }}>
                DEV
              </div>
            </div>
          )}
{useNewCuffing && (
              <div style={{ position: 'relative' }}>
                <CuffingMode onNavigate={(r) => navigate(r)} />
                {import.meta.env.DEV && (
                  <div style={{ position: 'absolute', top: 12, right: 12 }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="text-sm text-amber-300 underline" onClick={() => { setUseNewCuffing(false); localStorage.setItem('useNewCuffing', 'false'); }}>Switch to legacy Cuffing</button>
                      <button className="text-sm text-amber-300/90" onClick={() => { try { localStorage.setItem(`overlayAck:${mode}`, 'true'); } catch (e) {} setOverlayAcknowledged(true); setOverlayChecked(true); }}>Ignore overlay (persist)</button>
                    </div>
                  </div>
                )}
              </div>
            )}
          <div style={{ maxWidth: 420, margin: '32px auto', background: 'var(--bg-elevated)', borderRadius: 12, boxShadow: '0 2px 8px #0001', padding: 32, position: 'relative' }}>
            <PageHeader title="Cuffing" subtitle="Intentional connections, at your pace" icon={<span>💖</span>} />
            <div style={{ margin: '0 0 28px 0', color: 'var(--text-muted)', fontSize: 14, textAlign: 'center', opacity: 0.65, fontStyle: 'italic' }}>
              A slower space for intentional connection.
            </div>

            {/* DEV helper to return to new Cuffing if you switched to legacy and can't find the toolbar */}
            {import.meta.env.DEV && (
              <div style={{ position: 'absolute', top: 12, right: 12 }}>
                <button className="text-sm px-3 py-2 rounded" style={{ background: 'rgba(255,204,51,0.08)', color: 'var(--text-primary)', border: '1px solid rgba(255,204,51,0.12)' }} onClick={() => { try { localStorage.setItem('useNewCuffing', 'true'); } catch (e) {} window.location.reload(); }}>
                  Switch to new Cuffing
                </button>
              </div>
            )}
            <div style={{ minHeight: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-elevated)', borderRadius: 8, marginBottom: 16 }}>
              {discoveryLoading ? (
                <LoadingProfile />
              ) : !profilesList || profilesList.length === 0 ? (
                <EmptyState
                  title="No profiles available"
                  description="We couldn't find any profiles right now. Try refreshing or check back later."
                  actionLabel="Refresh"
                  onAction={() => setRefreshToken((t) => t + 1)}
                  variant="gentle"
                />
              ) : !profile ? (
                dailyExploreCount >= 3 ? (
                  <EmptyState
                    title="You're all caught up for today"
                    description="Take your time. More connections will be available tomorrow."
                    variant="gentle"
                  />
                ) : (
                  <LoadingProfile />
                )
              ) : allViewed ? (
                <EmptyState
                  title="End of the feed"
                  description="You’ve reached the end of available profiles for now. Start over or refresh to try again."
                  actionLabel="Start over"
                  onAction={() => {
                    viewedSetRef.current = new Set();
                    setAllViewed(false);
                    setProfileIdx(0);
                    setMessage(null);
                  }}
                  variant="encouraging"
                />
              ) : (
                <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ marginBottom: 12, color: 'var(--text-muted)' }}>These are the connections curated for you right now.</div>
                  <div className="diablo-vignette" aria-hidden="true" />

                  <div className="diablo-row" role="list" aria-label="Curated profiles">
                    {(() => {
                      const cards = [] as typeof profilesList;
                      // Build exactly 5 cards from available profiles (repeat last if needed)
                      for (let i = 0; i < 5; i++) {
                        const p = profilesList[i] ?? profilesList[profilesList.length - 1];
                        if (p) cards.push(p);
                      }
                      return cards.map((p, i) => (
                        <div key={`diablo-${i}`} className="diablo-card card-entrance" style={{ animationDelay: `${i * 140}ms` }} role="listitem">
                          <CuffingProfileCard profile={p} />
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              )}
            </div>

            {/* Navigation controls for discovery */}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 8 }}>
              <button onClick={handlePrev} disabled={!profile || profileIdx === 0} style={{ padding: '8px 14px', borderRadius: 8 }}>
                Previous
              </button>
              <button onClick={handleNext} disabled={!profile || allViewed} style={{ padding: '8px 14px', borderRadius: 8 }}>
                Next
              </button>
            </div>

            <InteractionButtons
              disabled={dailyExploreCount >= 3 || !overlayAcknowledged}
              onInteract={action => {
                handleInteract(action);
                setTimeout(() => {
                  setMessage(null);
                }, 1200);
              }}
            />
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', margin: '18px 0 0 0' }}>
              <div style={{ color: 'var(--text-muted)', opacity: 0.8, fontWeight: 500 }}>
                <ActionButton
                  variant="ghost"
                  size="md"
                  onClick={handleReflect}
                >
                  Reflect
                </ActionButton>
              </div>
            </div>

          {message === null && (
            <div style={{ textAlign: 'center', margin: '28px 0 0 0', color: 'var(--text-muted)', fontSize: 13, opacity: 0.5 }}>
              Want to reflect on how that felt?
            </div>
          )}
          <div style={{ textAlign: 'center', margin: '8px 0 0 0' }}>
            {dailyExploreCount >= 3 ? (
              <span style={{ fontSize: 13, color: 'var(--text-secondary)', opacity: 0.6 }}>
                You’ll see more connections tomorrow.
              </span>
            ) : (
              <span style={{ fontSize: 13, color: 'var(--text-secondary)', opacity: 0.6 }}>
                You’ll see a few connections per day.
              </span>
            )}
          </div>
          {message && (
            <div style={{ textAlign: 'center', color: 'var(--accent-primary)', marginTop: 12, fontWeight: 600 }}>{message}</div>
          )}
          {showReflect && (
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              background: 'rgba(0,0,0,0.98)',
              borderRadius: 12,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 10
            }}>
              <div style={{ background: 'var(--bg-elevated)', borderRadius: 12, boxShadow: '0 2px 8px #0002', padding: 28, minWidth: 280, maxWidth: 340 }}>
                <div style={{ color: 'var(--accent-primary)', fontWeight: 700, fontSize: 18, marginBottom: 12 }}>Reflection</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: 15, marginBottom: 10 }}>
                  What is something you noticed about yourself today?
                </div>
                <textarea
                  style={{
                    width: '100%',
                    minHeight: 70,
                    borderRadius: 8,
                    border: '1px solid var(--border-subtle)',
                    padding: 10,
                    fontSize: 15,
                    color: 'var(--text-primary)',
                    marginBottom: 16,
                    resize: 'vertical',
                    background: 'var(--bg-elevated)',
                  }}
                  value={reflectionText}
                  onChange={e => setReflectionText(e.target.value)}
                  placeholder="Write your reflection..."
                />
                <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                  <ActionButton
                    variant="secondary"
                    size="sm"
                    onClick={handleReflectCancel}
                  >
                    Cancel
                  </ActionButton>
                  <ActionButton
                    variant="primary"
                    size="sm"
                    onClick={handleReflectSave}
                    disabled={!reflectionText.trim()}
                  >
                    Save
                  </ActionButton>
                </div>
              </div>
            </div>
          )}
          <DailyReflection />
          <div style={{ marginTop: 24 }}>
            {(!savedReflection || savedReflection.trim() === '') ? (
              <EmptyState
                title="This space is here when you want it."
                description="Some people use this to notice patterns over time. Nothing is required here."
                actionLabel="Write a reflection"
                onAction={handleReflect}
                variant="gentle"
              />
            ) : null}
          </div>
        </div>
      </div>
      </div>
    </ModeConsentGate>
    </ErrorBoundary>
  );
}

export default CuffingPage;
