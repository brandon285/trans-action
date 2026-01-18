import { useState, useEffect, useRef, type ReactNode } from 'react';
import { useAuth } from "@/contexts/AuthContext";
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Heart, X, Calendar, MessageCircle } from 'lucide-react';
import { modeColors } from '@/theme/tokens';

interface Profile {
  id: number;
  name: string;
  tagline: string;
  image?: string;
  revealed: boolean;
}

const mockProfiles: Profile[] = [
  { id: 1, name: 'Alexandria', tagline: 'Looking for something real', image: '', revealed: false },
  { id: 2, name: 'Jordan', tagline: 'Adventure seeker at heart', image: '', revealed: false },
  { id: 3, name: 'Sophia', tagline: 'Coffee enthusiast & bookworm', image: '', revealed: false },
  { id: 4, name: 'Marcus', tagline: 'Making every moment count', image: '', revealed: false },
  { id: 5, name: 'Isabella', tagline: 'Artist with a wandering soul', image: '', revealed: false },
];

interface CuffingModeProps {
  onNavigate?: (route: string) => void;
}

// Minimal DateScheduler shim used for the preview (keeps this component self-contained)
export type DateData = { date: string; notes?: string };
function DateScheduler({ isOpen, onClose, onSchedule, personName }: { isOpen: boolean; onClose: () => void; onSchedule: (d: DateData) => void; personName?: string }) {
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/80 flex items-center justify-center z-50" onClick={onClose}>
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} transition={{ type: 'spring' }} onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-3xl p-6 bg-gradient-to-br from-black/90 to-red-950/80 border border-amber-600/20">
            <h3 className="text-xl font-semibold text-amber-100 mb-2">Schedule a date with {personName}</h3>
            <input className="w-full mb-3 p-3 rounded-md bg-black/30 border border-amber-600/20" type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} />
            <textarea className="w-full p-3 mb-4 rounded-md bg-black/30 border border-amber-600/20" placeholder="Add a note (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} />
            <div className="flex gap-3">
              <button onClick={onClose} className="flex-1 py-3 rounded-xl border border-amber-600/30 text-amber-100">Cancel</button>
              <button onClick={() => { onSchedule({ date, notes }); onClose(); }} className="flex-1 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-600 text-black font-semibold">Send</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Small toast shim for preview (auto-dismiss)
function useToast() {
  const [toasts, setToasts] = useState<Array<{ id: number; title: string; description?: string }>>([]);
  const push = (title: string, description?: string) => {
    const id = Date.now();
    setToasts((t) => [...t, { id, title, description }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  };
  const UI = (
    <div className="fixed right-6 bottom-6 z-50 flex flex-col gap-3">
      {toasts.map((t) => (
        <div key={t.id} className="p-3 rounded-lg bg-black/85 border border-amber-700/20 text-amber-100 shadow-lg max-w-xs">
          <div className="font-semibold">{t.title}</div>
          {t.description && <div className="text-sm opacity-80">{t.description}</div>}
        </div>
      ))}
    </div>
  );
  return { push, UI };
}

export default function CuffingMode({ onNavigate }: CuffingModeProps) {
  console.log("[CuffingMode] mounted");
  const { user } = useAuth();
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
  const [revealedCount, setRevealedCount] = useState(0);
  const [focusedCard, setFocusedCard] = useState<number | null>(null);
  const [showDateScheduler, setShowDateScheduler] = useState(false);
  const [connectedProfiles, setConnectedProfiles] = useState<number[]>([]);
  const [showPremiumPrompt, setShowPremiumPrompt] = useState(false);
  const isPremium = false; // preview stub

  const sceneRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  // Local placeholder for compatibility with legacy page debug panel

  const toast = useToast();
  const [showFallback, setShowFallback] = useState(false);
  const [debugRing, setDebugRing] = useState(false);

  // Fetch profiles (DEV uses mock fallback)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      if (import.meta.env.DEV) console.debug('[CuffingMode] fetch start', { userId: user?.id });
      try {
        // TODO: replace with real fetch (supabase or API) and include user?.id if needed
        // Example:
        // const { data, error } = await supabase.from('profiles').select('*')...;
        // if (error) throw error;

        const data = mockProfiles as Profile[];
        if (!cancelled) {
          setProfiles(data ?? []);
          if (import.meta.env.DEV) {
            console.debug('[CuffingMode] fetch success', { count: (data ?? []).length });
            console.debug('[CuffingMode] profiles set (ids)', { ids: (data ?? []).map(p => p.id), count: (data ?? []).length });
          }
        }
      } catch (e: any) {
        if (!cancelled) {
          setError(e?.message ?? 'Failed to load Cuffing.');
          // DEV fallback
          if (import.meta.env.DEV) setProfiles(mockProfiles);
          else setProfiles([]);
          if (import.meta.env.DEV) console.debug('[CuffingMode] fetch failed', e);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [user?.id]);

  // DEV: runtime debug logs to verify component visibility and state
  useEffect(() => {
    console.debug('[CuffingMode] state', { profilesCount: profiles.length, showFallback, revealedCount });
  }, [profiles.length, showFallback, revealedCount]);

  // Quick on-screen states for DEV (rendered as an overlay inside the scene so it doesn't change layout)
  let content: ReactNode = null;
  if (loading) {
    content = (
      <div style={{ padding: 24, color: '#E8ECFF' }}>
        <div>Loading Cuffing…</div>
        <div style={{ marginTop: 8, opacity: 0.75, fontSize: 12 }}>
          DEV: hasUser={String(Boolean(user))} profiles={profiles.length}
        </div>
      </div>
    );
  } else if (error) {
    content = (
      <div style={{ padding: 24, color: '#E8ECFF' }}>
        <div style={{ fontWeight: 800, marginBottom: 8 }}>Cuffing couldn't load</div>
        <div style={{ opacity: 0.8 }}>{error}</div>
      </div>
    );
  } else if (profiles.length === 0) {
    content = (
      <div style={{ padding: 24, color: '#E8ECFF' }}>
        <div style={{ fontWeight: 800, marginBottom: 8 }}>No profiles yet</div>
        <div style={{ opacity: 0.8 }}>This is expected in DEV until discovery is wired.</div>
      </div>
    );
  }
  const DEV = import.meta.env.DEV;
  if (DEV) {
    console.debug('[CuffingMode] render check', {
      hasSelectedProfile: Boolean(selectedProfile),
      profilesCount: profiles?.length ?? 0,
      revealedCount,
      focusedCard,
      showFallback,
      isPremium,
      showPremiumPrompt,
    });
  }

  // DEV: log scene height once after mount
  useEffect(() => {
    if (!DEV) return;
    try {
      const h = sceneRef.current?.getBoundingClientRect().height;
      // eslint-disable-next-line no-console
      console.debug('[CuffingMode] scene height (px):', h);
    } catch (e) {}
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // DEV: log stage height and count of rendered cards whenever profiles/reveals change
  useEffect(() => {
    if (!DEV) return;
    try {
      const h = stageRef.current?.getBoundingClientRect().height;
      const nodes = stageRef.current?.querySelectorAll('[data-cuffing-card="true"]') ?? [];
      const count = nodes.length;
      const expected = (profiles.length === 0) ? 0 : 5;
      // eslint-disable-next-line no-console
      console.debug('[CuffingMode] stage height (px):', h, 'rendered cards:', count, 'expected:', expected);
      if (count !== expected) {
        console.warn('[CuffingMode] Unexpected card count', { count, expected, profilesCount: profiles.length, revealedCount });
      }
      // Verify each node is inside the stage and report profile ids + rects
      const info = Array.from(nodes).map((n: Element) => {
        const el = n as HTMLElement;
        const id = el.getAttribute('data-profile-id');
        const idx = el.getAttribute('data-cuffing-card-index');
        let rect: any = null;
        try {
          const r = el.getBoundingClientRect();
          rect = { left: Math.round(r.left), top: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height) };
        } catch (e) {}
        const comp = (() => {
          try {
            const s = getComputedStyle(el);
            return { opacity: s.opacity, pointerEvents: s.pointerEvents, visibility: s.visibility, transform: s.transform };
          } catch (e) { return {}; }
        })();
        return { index: idx, id, rect, comp };
      });
      // eslint-disable-next-line no-console
      console.debug('[CuffingMode] card nodes info:', info);
      Array.from(nodes).forEach((n: Element, i) => {
        if (!stageRef.current?.contains(n)) {
          console.error('[CuffingMode] card node not contained by stageRef', { nodeIndex: i, node: n });
        }
      });
    } catch (e) {}
  }, [profiles.length, revealedCount]);

  // DEV: DOM-level diagnostic that uses document.querySelectorAll to ensure elements are in the DOM
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    setTimeout(() => {
      try {
        const domCount = document.querySelectorAll('[data-cuffing-card="true"]').length;
        // eslint-disable-next-line no-console
        console.debug('[CuffingMode] DOM cards:', domCount);
        const stageCount = stageRef.current?.querySelectorAll('[data-cuffing-card="true"]').length ?? 0;
        if (domCount !== stageCount) {
          console.warn('[CuffingMode] DOM vs stage mismatch', { domCount, stageCount });
        }
      } catch (e) {}
    }, 0);
  }, [profiles.length]);

  // DEV: assert ring cards are present after load
  useEffect(() => {
    if (!DEV) return;
    if (!loading) {
      setTimeout(() => {
        try {
          // eslint-disable-next-line no-console
          console.debug('[CuffingMode] ring cards in DOM:', document.querySelectorAll('[data-cuffing-card="true"]').length);
        } catch (e) {}
      }, 0);
    }
  }, [loading, profiles.length]);




  const handleCardClick = (profile: Profile) => {
    if (!profile.revealed && revealedCount < 3) {
      setProfiles((prev) => prev.map((p) => (p.id === profile.id ? { ...p, revealed: true } : p)));
      setRevealedCount((prev) => prev + 1);
      setFocusedCard(profile.id);
      setTimeout(() => {
        // Use the clicked `profile` directly to avoid stale `profiles` closure
        setSelectedProfile(profile);
        setFocusedCard(null);
      }, 1200);
    } else if (profile.revealed) {
      setSelectedProfile(profile);
    }
  };

  const handleConnect = () => {
    if (selectedProfile) {
      setConnectedProfiles((prev) => [...prev, selectedProfile.id]);
      toast.push('Connection made!', `You and ${selectedProfile.name} can now message each other`);
    }
  };

  const handlePass = () => {
    setSelectedProfile(null);
  };

  const handleScheduleDate = () => {
    if (!isPremium) {
      setShowPremiumPrompt(true);
      return;
    }
    setShowDateScheduler(true);
  };

  const handleDateScheduled = (dateData: DateData) => {
    toast.push('Date invitation sent!', `Invitation scheduled for ${dateData.date}${dateData.notes ? ` — ${dateData.notes}` : ''} with ${selectedProfile?.name}`);
    setShowDateScheduler(false);
    setSelectedProfile(null);
  };

  const isConnected = selectedProfile ? connectedProfiles.includes(selectedProfile.id) : false;

  return (
    <div style={{ position: 'relative' }}>
      {/* DEV-only overlay: hard render test + JSON state (does not affect scene layout) */}
      {DEV && (
        <div style={{ position: 'absolute', top: 12, left: 12, zIndex: 99999, pointerEvents: 'none', padding: 10, borderRadius: 8, border: '2px solid lime', color: '#fff', background: 'rgba(0,255,0,0.06)', minWidth: 220 }}>
          <div style={{ fontWeight: 800, marginBottom: 8 }}>CUFFINGMODE: HARD RENDER TEST</div>
          <pre style={{ whiteSpace: 'pre-wrap', margin: 0, fontSize: 12 }}>{JSON.stringify({ loading, profilesCount: profiles?.length ?? 0, showFallback, revealedCount }, null, 2)}</pre>
        </div>
      )}

      <div ref={sceneRef} className="relative w-full min-h-[70vh] overflow-hidden bg-gradient-to-br from-red-950 via-rose-900/40 to-black text-amber-50" style={{ zIndex: 2 }}>
        {toast.UI}
        {import.meta.env.DEV && (
          <div style={{ position: 'fixed', top: 80, left: 220, zIndex: 99998, pointerEvents: 'none', background: 'rgba(255,255,255,0.95)', color: '#000', padding: '6px 8px', borderRadius: 8, fontSize: 12, fontWeight: 700 }}>
            DEV: Cuffing content present
          </div>
        )}

        {/* Render content (loading / error / empty) as an overlay so it doesn't change scene height */}
        {content && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 40, pointerEvents: 'auto' }}>
            <div>{content}</div>
          </div>
        )}
      {/* DEV toolbar inside new Cuffing UI */}
      {import.meta.env.DEV && (
        <div style={{ position: 'fixed', top: 12, left: 12, zIndex: 9999, display: 'flex', gap: 8, background: 'rgba(0,0,0,0.5)', padding: 6, borderRadius: 8 }}>
          <button
            onClick={() => {
              try { localStorage.setItem('useNewCuffing', 'false'); } catch (e) {}
              // reload to let CuffingPage pick up legacy mode
              window.location.reload();
            }}
            className="text-xs px-2 py-1 rounded"
            style={{ background: 'rgba(255,170,0,0.08)', color: 'var(--text-primary)', border: '1px solid rgba(255,170,0,0.12)' }}
          >
            Switch to legacy
          </button>

          <button
            onClick={() => {
              try {
                // eslint-disable-next-line no-console
                console.debug('[CuffingMode] DEV ACK clicked — dispatching dev:ack-overlay');
                window.dispatchEvent(new CustomEvent('dev:ack-overlay', { detail: 'cuffing' }));
              } catch (e) {
                // eslint-disable-next-line no-console
                console.debug('[CuffingMode] Dispatch failed', e);
              }
            }}
            className="text-xs px-2 py-1 rounded"
            style={{ background: 'rgba(255,0,255,0.06)', color: 'var(--text-primary)', border: '1px solid rgba(255,0,255,0.08)' }}
          >
            ACK OVERLAY
          </button>

          <button
            onClick={() => {
              try { (window as any).devForceOverlayAck && (window as any).devForceOverlayAck(); } catch (e) { }
            }}
            className="text-xs px-2 py-1 rounded"
            style={{ background: 'rgba(220,38,38,0.06)', color: 'var(--text-primary)', border: '1px solid rgba(220,38,38,0.12)' }}
          >
            FORCE ACK
          </button>

          <button
            onClick={() => {
              try {
                // If no profiles are present, seed mock profiles for DEV so AUTO REVEAL is visible immediately
                if ((profiles?.length ?? 0) === 0) {
                  setProfiles(mockProfiles);
                  // eslint-disable-next-line no-console
                  console.debug('[CuffingMode] DEV AUTO-REVEAL seeded mock profiles', { seeded: true, seededCount: mockProfiles.length });
                }

                setRevealedCount((prev) => {
                  const next = prev === 5 ? 0 : 5;
                  // eslint-disable-next-line no-console
                  console.debug('[CuffingMode] DEV AUTO-REVEAL toggled', { previous: prev, next, profilesCount: (profiles?.length ?? 0) || mockProfiles.length });
                  return next;
                });
              } catch (e) {
                // eslint-disable-next-line no-console
                console.debug('[CuffingMode] DEV AUTO-REVEAL failed', e);
              }
            }}
            className="text-xs px-2 py-1 rounded"
            style={{ background: 'rgba(34,197,94,0.06)', color: 'var(--text-primary)', border: '1px solid rgba(34,197,94,0.12)' }}
          >
            AUTO REVEAL
          </button>

          <button
            onClick={() => { setDebugRing(d => { const next = !d; try { console.debug('[CuffingMode] debugRing toggled', { debugRing: next }); } catch (e) {} return next; }); }}
            className="text-xs px-2 py-1 rounded"
            style={{ background: 'rgba(6,182,212,0.06)', color: 'var(--text-primary)', border: '1px solid rgba(6,182,212,0.12)' }}
          >
            Toggle ring outlines
          </button>

          <div style={{ alignSelf: 'center', fontSize: 12, opacity: 0.9, color: 'var(--text-muted)' }}>DEV</div>
        </div>
      )}

      {/* DEV state panel (visible) */}
      {import.meta.env.DEV && (
        <div style={{ position: 'fixed', top: 68, left: 12, zIndex: 9999, background: 'rgba(0,0,0,0.6)', padding: 8, borderRadius: 8, color: '#fff', fontSize: 12, maxWidth: 360 }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>Cuffing (DEV) state</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{ minWidth: 140 }}><strong>profiles:</strong> {profiles.length}</div>
            <div style={{ minWidth: 140 }}><strong>focused:</strong> {String(focusedCard ?? '—')}</div>
          </div>
          <div style={{ marginTop: 6 }}><strong>selected:</strong> {selectedProfile ? selectedProfile.name : '—'}</div>
          <div style={{ marginTop: 6 }}><strong>revealedCount:</strong> {revealedCount}</div>
          <div style={{ marginTop: 6 }}><strong>loading:</strong> {String(loading)}</div>
          <div style={{ marginTop: 6 }}><strong>overlayChecked:</strong> {String((window as any).__overlayChecked || 'n/a')}</div>
          <div style={{ marginTop: 6 }}>
            <button onClick={() => { try { (window as any).devForceOverlayAck && (window as any).devForceOverlayAck(); } catch (e){} }} className="text-xs px-2 py-1 rounded" style={{ background: 'rgba(255,255,255,0.06)' }}>Force show content</button>
            <button onClick={() => setShowFallback(s => !s)} className="text-xs px-2 py-1 rounded ml-2" style={{ background: 'rgba(255,255,255,0.06)' }}>{showFallback ? 'Hide fallback' : 'Show fallback content'}</button>
          </div>
        </div>
      )}

      {/* DEV fallback content (quick visible cards) */}
      {import.meta.env.DEV && showFallback && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9000, pointerEvents: 'auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 180px)', gap: 16 }}>
            {profiles.map((p) => (
              <div key={`fallback-${p.id}`} style={{ width: 180, height: 300, borderRadius: 12, background: 'linear-gradient(135deg, rgba(255,170,0,0.06), rgba(139,0,0,0.6))', border: '2px solid rgba(255,170,0,0.18)', boxShadow: '0 10px 30px rgba(0,0,0,0.6)', padding: 12, color: '#fff' }}>
                <div style={{ fontWeight: 800, marginBottom: 8 }}>{p.name}</div>
                <div style={{ opacity: 0.8, fontSize: 13 }}>{p.tagline}</div>
                <div style={{ marginTop: 'auto', textAlign: 'center' }}>
                  <button onClick={() => setSelectedProfile(p)} style={{ marginTop: 12, padding: '8px 12px', borderRadius: 8, background: 'linear-gradient(135deg,#ffaa00,#ff6b00)', color: '#000' }}>Open</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Atmosphere */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 2 }}>
        <motion.div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full blur-[120px]" style={{ background: 'radial-gradient(circle, rgba(255, 170, 0, 0.15) 0%, transparent 70%)' }} animate={{ x: [0, 30, 0], y: [0, -20, 0], scale: [1, 1.15, 1] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full blur-[100px]" style={{ background: 'radial-gradient(circle, rgba(139, 0, 0, 0.2) 0%, transparent 70%)' }} animate={{ x: [0, -20, 0], y: [0, 25, 0], scale: [1.1, 1, 1.1] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} />
      </div>

      <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 3 }}>
        {[...Array(25)].map((_, i) => (
          <motion.div key={i} className="absolute rounded-full" style={{ width: `${2 + Math.random() * 3}px`, height: `${2 + Math.random() * 3}px`, background: `radial-gradient(circle, ${['#ffaa00', '#ff6b00', '#ff9500'][i % 3]}, transparent)`, left: `${Math.random() * 100}%`, bottom: `${-10 + Math.random() * 20}%`, filter: 'blur(1px)' }} animate={{ y: [-100, -window.innerHeight - 100], x: [0, (Math.random() - 0.5) * 100], opacity: [0, 0.8, 0.8, 0], scale: [0, 1, 1, 0.5] }} transition={{ duration: 8 + Math.random() * 6, repeat: Infinity, delay: Math.random() * 5, ease: 'easeOut' }} />
        ))}
      </div>

      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="absolute top-8 left-1/2 -translate-x-1/2 z-10">
        <h1 className="text-amber-200/80 tracking-[0.3em] text-sm flex items-center gap-2"><Sparkles className="w-4 h-4" /> CUFFING <Sparkles className="w-4 h-4" /></h1>
      </motion.div>

      {/* Stage wrapper with perspective and higher z-index so card ring is visible */}
      <div ref={stageRef} className="absolute inset-0 flex items-center justify-center" style={{ zIndex: 20, pointerEvents: 'auto', perspective: 1200, transformStyle: 'preserve-3d' }}>
        <div className="relative w-full h-full flex items-center justify-center" style={{ zIndex: 30 }}>
          {(() => {
            // Always render exactly 5 card shells (repeat last if needed)
            const MAX_CARDS = 5;
            const cards: Profile[] = [];
            for (let i = 0; i < MAX_CARDS; i++) {
              const p = profiles[i] ?? profiles[profiles.length - 1];
              if (p) cards.push(p);
            }

            return cards.map((profile, index) => {
              const totalCards = cards.length;
              const angle = (index / totalCards) * Math.PI * 2 - Math.PI / 2;
              const radius = 300;
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius * 0.6;
              const z = Math.sin(angle) * 100;
              const rotateY = Math.cos(angle) * 15;
              const rotateX = -Math.sin(angle) * 8;
              const isFocused = focusedCard === profile.id;

              // Pattern A: show card shells always; reveal is based on explicit revealed flag OR index < revealedCount
              const isRevealed = Boolean(profile.revealed) || index < revealedCount;

              return (
                <div
                  key={`card-wrap-${index}-${profile.id}`}
                  className="absolute cuffing-card"
                  data-cuffing-card="true"
                  style={{ left: '50%', top: '50%', transform: 'translate(-50%, -50%)', pointerEvents: 'none', ...(debugRing ? { outline: '2px solid cyan', background: 'rgba(0,255,255,0.05)' } : {}) }}
                >
                  <motion.div
                    data-cuffing-node
                    data-cuffing-node-index={index}
                    data-cuffing-node-id={profile.id}
                    data-profile-id={profile.id}
                    className="absolute cursor-pointer"
                    style={{
                      pointerEvents: 'auto',
                      zIndex: 30,
                      x: isFocused ? 0 : x,
                      y: isFocused ? 0 : y,
                      z: isFocused ? 200 : z,
                      rotateY: isFocused ? 0 : rotateY,
                      rotateX: isFocused ? 0 : rotateX,
                      transformStyle: 'preserve-3d',
                    }}
                    initial={{ opacity: 0, scale: 0.85, y: y + 80, rotateX: -30 }}
                    animate={{ opacity: 1, scale: isFocused ? 1.2 : 1, y: isFocused ? 0 : y, rotateX: isFocused ? 0 : rotateX, rotateY: isFocused ? 0 : rotateY }}
                    transition={{ delay: index * 0.15, duration: 0.8, type: 'spring' }}
                    whileHover={{ scale: isFocused ? 1.2 : 1.08, z: isFocused ? 200 : z + 30, transition: { duration: 0.3 } }}
                    onClick={() => handleCardClick(profile)}
                    onPointerDown={(e) => {
                      if (import.meta.env.DEV) {
                        // eslint-disable-next-line no-console
                        console.debug('[CuffingMode] card pointerdown', { index, id: profile.id, x: e.clientX, y: e.clientY, target: (e.target as HTMLElement).tagName });
                      }
                    }}
                    role="button"
                    tabIndex={0}
                  >
                    {import.meta.env.DEV && (
                      <div style={{ position: 'absolute', top: 8, left: 8, zIndex: 9999, color: '#fff', fontSize: 12, fontWeight: 700, pointerEvents: 'none' }}>
                        CARD {index}
                      </div>
                    )}
                    <motion.div className="relative w-[220px] h-[340px]" animate={{ y: isFocused ? 0 : [0, -15, 0] }} transition={{ y: { duration: 4 + index * 0.3, repeat: Infinity, ease: 'easeInOut', delay: index * 0.5 } }} style={{ transformStyle: 'preserve-3d' }}>
                      <motion.div className="absolute inset-0 rounded-2xl blur-xl" style={{ background: isRevealed ? 'radial-gradient(circle, rgba(255, 170, 0, 0.4), transparent)' : 'radial-gradient(circle, rgba(139, 0, 0, 0.3), transparent)' }} animate={{ opacity: [0.3, 0.6, 0.3], scale: [1, 1.1, 1] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }} />

                      <AnimatePresence mode="wait">
                        {!isRevealed ? (
                          <motion.div key="back" className="absolute inset-0 rounded-2xl overflow-hidden" style={{ background: 'linear-gradient(135deg, rgba(139, 0, 0, 0.9) 0%, rgba(70, 0, 0, 0.9) 100%)', border: '2px solid rgba(255, 170, 0, 0.5)', boxShadow: `0 10px 40px rgba(0, 0, 0, 0.5), inset 0 0 30px rgba(255, 170, 0, 0.1), 0 0 20px rgba(255, 170, 0, 0.3)`, transformStyle: 'preserve-3d', backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }} initial={{ rotateY: 0 }} exit={{ rotateY: 90, scale: 1.1, z: 50 }} transition={{ duration: 0.4, ease: 'easeInOut' }}>
                            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: `radial-gradient(circle at 50% 50%, transparent 30%, rgba(255, 170, 0, 0.1) 31%, transparent 32%), repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255, 170, 0, 0.05) 10px, rgba(255, 170, 0, 0.05) 20px)` }} />

                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                              <motion.div className="relative" animate={{ rotate: [0, 360] }} transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}>
                                <div className="w-28 h-28 rounded-full border-4 border-amber-600/40 flex items-center justify-center">
                                  <div className="w-20 h-20 rounded-full border-4 border-amber-600/60 flex items-center justify-center">
                                    <Sparkles className="w-12 h-12 text-amber-600/70" />
                                  </div>
                                </div>
                              </motion.div>

                              <div className="absolute top-4 left-4 w-10 h-10"><div className="absolute inset-0 border-t-3 border-l-3 border-amber-600/60 rounded-tl-2xl" /><div className="absolute top-1 left-1 w-2 h-2 rounded-full bg-amber-600/60" /></div>
                              <div className="absolute top-4 right-4 w-10 h-10"><div className="absolute inset-0 border-t-3 border-r-3 border-amber-600/60 rounded-tr-2xl" /><div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-600/60" /></div>
                              <div className="absolute bottom-4 left-4 w-10 h-10"><div className="absolute inset-0 border-b-3 border-l-3 border-amber-600/60 rounded-bl-2xl" /><div className="absolute bottom-1 left-1 w-2 h-2 rounded-full bg-amber-600/60" /></div>
                              <div className="absolute bottom-4 right-4 w-10 h-10"><div className="absolute inset-0 border-b-3 border-r-3 border-amber-600/60 rounded-br-2xl" /><div className="absolute bottom-1 right-1 w-2 h-2 rounded-full bg-amber-600/60" /></div>

                            </div>

                            <motion.div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(255, 170, 0, 0.2) 50%, transparent 100%)' }} animate={{ x: ['-100%', '200%'] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', repeatDelay: 2 }} />
                          </motion.div>
                        ) : (
                          <motion.div key="front" className="absolute inset-0 rounded-2xl overflow-hidden" style={{ background: 'linear-gradient(135deg, rgba(255, 120, 0, 0.15) 0%, rgba(139, 0, 0, 0.8) 100%)', border: '2px solid rgba(255, 170, 0, 0.8)', boxShadow: `0 15px 50px rgba(0, 0, 0, 0.6), inset 0 0 40px rgba(255, 170, 0, 0.15), 0 0 30px rgba(255, 170, 0, 0.5)`, transformStyle: 'preserve-3d', backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }} initial={{ rotateY: -90, scale: 1.1, z: 50 }} animate={{ rotateY: 0, scale: 1, z: 0 }} transition={{ duration: 0.4, ease: 'easeInOut' }} onPointerDown={(e) => { if (import.meta.env.DEV) { /* eslint-disable-next-line no-console */ console.debug('[CuffingMode] front pointerdown', { index, id: profile.id, x: e.clientX, y: e.clientY, target: (e.target as HTMLElement).tagName }); } }}>
                            <div style={{ position: 'absolute', top: 8, left: 8, zIndex: 9999, color: '#fff', fontSize: 12, fontWeight: 700, pointerEvents: 'none' }}>{import.meta.env.DEV ? 'FRONT' : null}</div>
                            <div className="absolute inset-4 top-4 bottom-24 rounded-xl overflow-hidden" style={{ background: 'radial-gradient(circle at center, rgba(255, 170, 0, 0.2) 0%, rgba(139, 0, 0, 0.6) 100%)' }}>
                              <motion.div initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.3, type: 'spring' }}>
                                <Sparkles className="w-20 h-20 text-amber-300/50" />
                              </motion.div>
                            </div>
                            <div className="absolute inset-0 border-2 border-amber-600/40 rounded-xl pointer-events-none" />

                            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 via-red-950/60 to-transparent">
                              <motion.h3 className="text-xl text-amber-100 mb-1" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>{profile.name}</motion.h3>
                              <motion.p className="text-sm text-amber-300/80" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>{profile.tagline}</motion.p>
                            </div>

                            <div className="absolute top-2 left-2 w-8 h-8 border-t-2 border-l-2 border-amber-500/70 rounded-tl-xl" />
                            <div className="absolute top-2 right-2 w-8 h-8 border-t-2 border-r-2 border-amber-500/70 rounded-tr-xl" />
                            <div className="absolute bottom-2 left-2 w-8 h-8 border-b-2 border-l-2 border-amber-500/70 rounded-bl-xl" />
                            <div className="absolute bottom-2 right-2 w-8 h-8 border-b-2 border-r-2 border-amber-500/70 rounded-br-xl" />

                            {isFocused && (
                              <motion.div className="absolute inset-0 flex items-center justify-center pointer-events-none" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0] }} transition={{ duration: 1 }}>
                                {[...Array(12)].map((_, i) => (
                                  <motion.div key={i} className="absolute w-2 h-2 bg-amber-400 rounded-full" initial={{ x: 0, y: 0, scale: 0 }} animate={{ x: Math.cos((i / 12) * Math.PI * 2) * 100, y: Math.sin((i / 12) * Math.PI * 2) * 100, scale: [0, 1, 0], opacity: [1, 1, 0] }} transition={{ duration: 1, ease: 'easeOut' }} />
                                ))}
                              </motion.div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  </motion.div>
                </div>
              );
            });
          })()}
        </div>
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute bottom-8 left-1/2 -translate-x-1/2 text-amber-300/60 text-sm">{revealedCount} of 3 revealed today</motion.div>

      <AnimatePresence>
        {selectedProfile && !focusedCard && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center z-50" onClick={() => setSelectedProfile(null)}>
            <motion.div initial={{ scale: 0.5, opacity: 0, rotateY: -30, z: -200 }} animate={{ scale: 1, opacity: 1, rotateY: 0, z: 0 }} exit={{ scale: 0.5, opacity: 0, rotateY: 30, z: -200 }} transition={{ type: 'spring', damping: 20 }} className="relative w-[400px] h-[600px] rounded-3xl overflow-hidden" style={{ background: 'linear-gradient(135deg, rgba(139, 0, 0, 0.9) 0%, rgba(70, 0, 0, 0.95) 100%)', border: '3px solid rgba(255, 170, 0, 0.8)', boxShadow: '0 20px 60px rgba(0, 0, 0, 0.7), inset 0 0 60px rgba(255, 170, 0, 0.1), 0 0 40px rgba(255, 170, 0, 0.6)', transformStyle: 'preserve-3d' }} onClick={(e) => e.stopPropagation()}>
              <div className="absolute top-4 left-4 w-16 h-16 border-t-3 border-l-3 border-amber-500/70 rounded-tl-2xl" />
              <div className="absolute top-4 right-4 w-16 h-16 border-t-3 border-r-3 border-amber-500/70 rounded-tr-2xl" />
              <div className="absolute bottom-24 left-4 w-16 h-16 border-b-3 border-l-3 border-amber-500/70 rounded-bl-2xl" />
              <div className="absolute bottom-24 right-4 w-16 h-16 border-b-3 border-r-3 border-amber-500/70 rounded-br-2xl" />

              <motion.div className="absolute inset-0 opacity-30" style={{ background: 'linear-gradient(135deg, transparent 0%, rgba(255, 170, 0, 0.3) 50%, transparent 100%)' }} animate={{ x: ['-100%', '100%'] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }} />

              <div className="absolute inset-8 top-8 bottom-40 rounded-2xl overflow-hidden border-2 border-amber-600/50">
                <div className="w-full h-full flex items-center justify-center" style={{ background: 'radial-gradient(circle at center, rgba(255, 170, 0, 0.25) 0%, rgba(139, 0, 0, 0.7) 100%)' }}>
                  <Sparkles className="w-28 h-28 text-amber-300/40" />
                </div>
              </div>

              <div className="absolute bottom-32 left-8 right-8 text-center">
                <h2 className="text-3xl text-amber-100 mb-2">{selectedProfile.name}</h2>
                <p className="text-amber-300/90">{selectedProfile.tagline}</p>
              </div>

              {!isConnected ? (
                <div className="absolute bottom-8 left-8 right-8 flex gap-4">
                  <motion.button onClick={handlePass} className="flex-1 py-3 rounded-xl border-2 border-amber-600/60 bg-transparent text-amber-300 hover:bg-amber-950/50 transition-all flex items-center justify-center gap-2" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <X className="w-5 h-5" /> Pass
                  </motion.button>
                  <motion.button onClick={handleConnect} className="flex-1 py-3 rounded-xl border-2 border-amber-500 text-black font-medium transition-all flex items-center justify-center gap-2" style={{ background: 'linear-gradient(135deg, #ffaa00 0%, #ff6b00 100%)', boxShadow: '0 0 20px rgba(255, 170, 0, 0.5), 0 10px 30px rgba(0, 0, 0, 0.3)' }} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Heart className="w-5 h-5" /> Connect
                  </motion.button>
                </div>
              ) : (
                <div className="absolute bottom-8 left-8 right-8">
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-4 p-3 rounded-xl flex items-center justify-center gap-2" style={{ background: 'rgba(34, 197, 94, 0.1)', border: '1px solid rgba(34, 197, 94, 0.3)' }}>
                    <Heart className="w-4 h-4 text-green-400 fill-green-400" />
                    <span className="text-sm text-green-400">Connected!</span>
                  </motion.div>

                  <div className="flex gap-3 mb-3">
                    <motion.button onClick={() => { if (onNavigate) onNavigate('/messages'); }} className="flex-1 py-4 rounded-xl border-2 text-amber-100 font-medium transition-all flex items-center justify-center gap-2" style={{ borderColor: '#ffaa00', background: 'rgba(255, 170, 0, 0.1)' }} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                      <MessageCircle className="w-5 h-5 flex-shrink-0" />
                      <span>Message</span>
                    </motion.button>
                  </div>

                  <motion.button onClick={handleScheduleDate} className="w-full py-3 rounded-xl border-2 text-black font-medium transition-all flex items-center justify-center gap-2 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #ffaa00 0%, #ff6b00 100%)', borderColor: '#ffaa00', boxShadow: '0 0 20px rgba(255, 170, 0, 0.5), 0 10px 30px rgba(0, 0, 0, 0.3)' }} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                    <div className="absolute top-1 right-1 px-2 py-0.5 rounded-full text-xs flex items-center gap-1" style={{ background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)', boxShadow: '0 0 10px rgba(251, 191, 36, 0.5)' }}>
                      <Sparkles className="w-3 h-3" /> PRO
                    </div>
                    <Calendar className="w-5 h-5" /> Schedule a Date
                  </motion.button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showPremiumPrompt && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center z-[60]" onClick={() => setShowPremiumPrompt(false)}>
            <motion.div initial={{ scale: 0.8, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.8, opacity: 0, y: 20 }} className="relative w-full max-w-md mx-4 rounded-3xl overflow-hidden" style={{ background: 'linear-gradient(135deg, rgba(251, 191, 36, 0.1) 0%, rgba(0, 0, 0, 0.95) 100%)', border: '2px solid rgba(251, 191, 36, 0.3)', boxShadow: '0 20px 60px rgba(0, 0, 0, 0.8), 0 0 40px rgba(251, 191, 36, 0.2)' }} onClick={(e) => e.stopPropagation()}>
              <motion.div className="absolute inset-0 opacity-30" style={{ background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 50%, #fbbf24 100%)', backgroundSize: '200% 200%' }} animate={{ backgroundPosition: ['0% 0%', '100% 100%', '0% 0%'] }} transition={{ duration: 5, repeat: Infinity, ease: 'linear' }} />

              <div className="relative p-8">
                <motion.div className="flex justify-center mb-6" animate={{ y: [0, -10, 0] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}>
                  <div className="p-4 rounded-full" style={{ background: 'radial-gradient(circle, rgba(251, 191, 36, 0.3) 0%, transparent 70%)' }}>
                    <Sparkles className="w-16 h-16" style={{ color: '#fbbf24' }} />
                  </div>
                </motion.div>

                <h3 className="text-2xl text-center mb-3" style={{ color: '#fbbf24' }}>Premium Feature</h3>
                <p className="text-center mb-6" style={{ color: modeColors.cuffing.onBackground }}>
                  Schedule dates and plan meetups with the Date Scheduler — available exclusively for Premium members.
                </p>

                <div className="space-y-3 mb-6">
                  {['Schedule dates at venues', 'Pick exact times & locations', 'Send personalized invitations', 'Unlimited date planning'].map((feature, i) => (
                    <motion.div key={feature} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 * i }} className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ background: 'rgba(251, 191, 36, 0.2)' }}>
                        <Sparkles className="w-3 h-3" style={{ color: '#fbbf24' }} />
                      </div>
                      <span className="text-sm" style={{ color: modeColors.cuffing.onBackground }}>{feature}</span>
                    </motion.div>
                  ))}
                </div>

                <motion.button onClick={() => setShowPremiumPrompt(false)} className="w-full py-4 rounded-xl font-medium text-black mb-3" style={{ background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 50%, #fbbf24 100%)', backgroundSize: '200% 200%', boxShadow: '0 10px 30px rgba(251, 191, 36, 0.3)' }} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} animate={{ backgroundPosition: ['0% 0%', '100% 100%', '0% 0%'] }} transition={{ backgroundPosition: { duration: 3, repeat: Infinity, ease: 'linear' } }}>Upgrade to Premium</motion.button>

                <button onClick={() => setShowPremiumPrompt(false)} className="w-full py-3 text-sm" style={{ color: modeColors.cuffing.onBackground }}>Maybe Later</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {selectedProfile && (
        <DateScheduler isOpen={showDateScheduler} onClose={() => setShowDateScheduler(false)} onSchedule={handleDateScheduled} personName={selectedProfile.name} />
      )}
    </div>
    </div>
  );
}

// DEV-only: log computed scene height on mount
(function addSceneHeightLogger() {
  try {
    // this runs when module is imported; real logging happens inside component mount via refs
  } catch (e) {
    // ignore
  }
})();
