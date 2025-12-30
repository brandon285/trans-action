import { ActionButton } from "../components/ui/ActionButton";
import { ModeConsentGate } from "../components/ModeConsentGate";
import { MODES } from "../config/modeConfig";
import { LoadingProfile } from "../components/ui/LoadingProfile";
import { EmptyState } from "../components/ui/EmptyState";

import { ModeHeader } from "../components/ModeHeader";
import { CuffingProfileCard } from "./CuffingProfileCard";
import PageHeader from "@/ui/PageHeader";
import { useEffect, useState, useRef } from "react";
import { hasAcknowledgedOverlay, acknowledgeOverlay } from "../lib/modeOverlayUtils";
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
      const acknowledged = await hasAcknowledgedOverlay(mode);
      if (mounted) {
        setOverlayChecked(true);
        setOverlayAcknowledged(acknowledged);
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
    setInteractions(todayInteractions);
    setDailyExploreCount(todayInteractions.filter(i => i.decision === 'explore').length);
    return () => { mounted = false; };
  }, [mode]);

  async function handleOverlayAcknowledge() {
    if (!mode) return;
    await acknowledgeOverlay(mode);
    setOverlayAcknowledged(true);
  }

  // Persist to sessionStorage
  useEffect(() => {
    sessionStorage.setItem('cuffing_interactions', JSON.stringify(interactions));
  }, [interactions]);

  const [profilesList, setProfilesList] = useState<typeof mockProfiles>(mockProfiles); // discovery source, will be filtered to exclude blocked users
  const [discoveryLoading, setDiscoveryLoading] = useState<boolean>(false);
  const profile = profilesList[profileIdx] || null;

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
      if (next.size >= profilesList.length) setAllViewed(true);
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

  function handleReflectCancel() {
    setShowReflect(false);
    setReflectionText('');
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

  function DailyReflection() {
    return (
      <div style={{ margin: '24px 0 0 0', padding: 16, background: 'rgba(255,255,255,0.04)', borderRadius: 8, textAlign: 'center' }}>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500, marginBottom: 6, lineHeight: 1.5 }}>
          Daily Reflection
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', opacity: 0.8, lineHeight: 1.6 }}>
          "Notice how your energy shifts when you allow yourself to move at your own pace."
        </div>
      </div>
    );
  }

  function InteractionButtons({ disabled, onInteract }: { disabled: boolean; onInteract: (action: string) => void }) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'stretch', margin: '24px 0 0 0' }}>
            <div style={{ display: 'flex', gap: 12 }}>
          <div style={{ flex: 1 }}>
            <ActionButton
              variant="primary"
              size="md"
              disabled={disabled}
              onClick={() => !disabled && onInteract('explore')}
            >
              Open to Explore
            </ActionButton>
          </div>
          <div style={{ flex: 1 }}>
            <ActionButton
              variant="secondary"
              size="md"
              disabled={disabled}
              onClick={() => !disabled && onInteract('pass')}
            >
              Not Right Now
            </ActionButton>
          </div>
        </div>
      </div>
    );
  }

  // Button handler for InteractionButtons
  function handleInteract(action: string) {
    if (action === 'explore') {
      handleExplore();
    } else if (action === 'pass') {
      handlePass();
    }
  }

  return (
    <ErrorBoundary fallback={<div>Discovery failed to load. Try reloading the page.</div>}>
      <ModeConsentGate mode={mode}>
        <div style={{ position: 'relative', minHeight: '100vh', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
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
          <div style={{ maxWidth: 420, margin: '32px auto', background: 'var(--bg-elevated)', borderRadius: 12, boxShadow: '0 2px 8px #0001', padding: 32, position: 'relative' }}>
            <PageHeader title="Cuffing" subtitle="Intentional connections, at your pace" icon={<span>💖</span>} />
            <div style={{ margin: '0 0 28px 0', color: 'var(--text-muted)', fontSize: 14, textAlign: 'center', opacity: 0.65, fontStyle: 'italic' }}>
              A slower space for intentional connection.
            </div>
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
