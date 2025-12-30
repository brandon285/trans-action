import ScreenContainer from "@/ui/ScreenContainer";
import { ThirstCard } from "./ThirstCard";
import { ThirstActions } from "./ThirstActions";
import PageHeader from "@/ui/PageHeader";
import { ModeHeader } from "@/components/ModeHeader";
import { useState } from "react";

const MOCK_PROFILE = {
  id: "00000000-0000-0000-0000-000000000000",
  name: "Alex",
  tagline: "Exploring connections in beta",
};

const PRESENCE_SIGNALS = [
  { id: 'p1', name: 'Nova', intent: 'Chat', color: '#ff6bcb', left: '12%', top: '28%', delay: 0 },
  { id: 'p2', name: 'Echo', intent: 'Dance', color: '#6be7ff', left: '28%', top: '12%', delay: 120 },
  { id: 'p3', name: 'Zen', intent: 'Listen', color: '#8dff6b', left: '50%', top: '18%', delay: 240 },
  { id: 'p4', name: 'Pyre', intent: 'Flirt', color: '#ffb86b', left: '72%', top: '24%', delay: 360 },
  { id: 'p5', name: 'Rift', intent: 'Explore', color: '#c98dff', left: '86%', top: '38%', delay: 480 },
  { id: 'p6', name: 'Lumen', intent: 'Share', color: '#61ffd9', left: '20%', top: '62%', delay: 600 },
  { id: 'p7', name: 'Vex', intent: 'Meet', color: '#ff6b6b', left: '64%', top: '58%', delay: 720 },
];

export default function ThirstPage() {
  const [active, setActive] = useState<string | null>(null);

  return (
    <ScreenContainer>
      <div style={{ maxWidth: 920, margin: '32px auto', padding: 20 }}>
        <ModeHeader />
        <PageHeader title="Thirst Mode" subtitle="A playful, casual space for spontaneous connections. Thirst Mode focuses on quick discovery and lighthearted interactions — content and features are in preview." icon={<span>🔥</span>} />

        <main>
          <div style={{ display: 'flex', gap: 24, flexDirection: 'column', alignItems: 'center' }}>
            {/* Club backdrop & presence signals */}
            <section style={{ width: '100%', maxWidth: 920, minHeight: 420, position: 'relative', marginBottom: 18 }} className="thirst-club-bg">
              <div className="club-gradient" />
              {/* Orbs */}
              {PRESENCE_SIGNALS.map((s) => (
                <button
                  key={s.id}
                  className={`presence-orb ${active === s.id ? 'active' : ''}`}
                  style={{ left: s.left, top: s.top, background: s.color, animationDelay: `${s.delay}ms` }}
                  onMouseEnter={() => setActive(s.id)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(s.id)}
                  onBlur={() => setActive(null)}
                  aria-label={`${s.name}: ${s.intent}`}
                >
                  <span className="orb-core" />
                  <div className={`frosted-card ${active === s.id ? 'visible' : ''}`}>
                    <div style={{ fontWeight: 700 }}>{s.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.intent}</div>
                  </div>
                </button>
              ))}

              {/* Center info + sample card */}
              <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', zIndex: 1, textAlign: 'center' }}>
                <h3 style={{ margin: 0, color: '#fff', textShadow: '0 6px 18px rgba(0,0,0,0.6)' }}>Atmosphere: Neon Club</h3>
                <div style={{ color: 'rgba(255,255,255,0.8)', marginTop: 8 }}>Anonymous presences flowing with soft neon pulses.</div>
                <div style={{ marginTop: 18 }}>
                  <ThirstCard profile={MOCK_PROFILE} />
                </div>
              </div>
            </section>

            {/* Actions & notes */}
            <div style={{ width: '100%', maxWidth: 560, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <ThirstActions />
              <div style={{ marginTop: 12, color: 'var(--text-muted)', textAlign: 'center', fontSize: 13 }}>
                <strong>Note:</strong> Presence signals are anonymous placeholders for now; tap to reveal minimal info.
              </div>
            </div>

          </div>
        </main>

        <footer style={{ marginTop: 28, textAlign: 'center', color: 'var(--text-muted)' }}>
          <small>Beta Preview — Thirst presence feature in design</small>
        </footer>
      </div>
    </ScreenContainer>
  );
}
