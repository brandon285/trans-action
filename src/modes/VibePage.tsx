import { ModeHeader } from "../components/ModeHeader";
import { ModeConsentGate } from "../components/ModeConsentGate";
import { MODES } from "../config/modeConfig";
import { ErrorBoundary } from "../ui/ErrorBoundary";



function CuratedFeed() {
  const items = [
    {
      title: "Local Chess Club",
      desc: "A relaxed space to play and learn chess with others.",
      tag: "Quiet",
      local: "Local",
      reflection: "A low-pressure way to enjoy strategy and quiet focus."
    },
    {
      title: "Community Art Night",
      desc: "Bring your own project or just enjoy the creative energy.",
      tag: "Creative",
      local: "Happening nearby",
      reflection: "An easy way to feel part of something without needing to perform."
    },
    {
      title: "Nature Walks Group",
      desc: "Gentle walks for connecting with nature and people.",
      tag: "Social",
      local: "In your area",
      reflection: "A gentle invitation to connect with nature and others at your own pace."
    },
    {
      title: "Book Exchange",
      desc: "Share and discover books that resonate with you.",
      tag: "Quiet",
      local: "Local",
      reflection: "A simple way to share and discover stories that matter to you."
    }
  ];
  return (
    <div style={{ marginTop: 32 }}>
      {items.map((item, i) => (
        <div key={i} style={{ background: '#f5fcfc', borderRadius: 10, boxShadow: '0 1px 6px #0001', padding: 20, marginBottom: 18 }}>
          <div style={{ fontWeight: 700, fontSize: 18, color: '#00796b', marginBottom: 4 }}>{item.title}</div>
          <div style={{ fontSize: 15, color: '#3a6d6d', marginBottom: 8 }}>{item.desc}</div>
          <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
            <span style={{ fontSize: 13, color: '#009688', background: '#e0f7fa', borderRadius: 6, padding: '2px 10px' }}>{item.tag}</span>
            <span style={{ fontSize: 13, color: '#3a6d6d', background: '#f5fcfc', borderRadius: 6, padding: '2px 10px', opacity: 0.7 }}>{item.local}</span>
          </div>
          <div style={{ fontSize: 13, color: '#3a6d6d', opacity: 0.6, marginTop: 10, textAlign: 'left' }}>
            {item.reflection}
          </div>
        </div>
      ))}
    </div>
  );
}

export function VibePage() {
  const allowed = true; // modeAccessGuard can be integrated later
  return (
    <ErrorBoundary fallback={<div>Discovery failed to load. Try refreshing.</div>}>
      <ModeConsentGate mode={MODES.VIBE}>
        <div style={{ minHeight: '100vh', background: '#e9f7f6' }}>
          <ModeHeader />
          <div style={{ maxWidth: 560, margin: '32px auto', background: '#fff', borderRadius: 14, boxShadow: '0 4px 18px #0001', padding: 32 }}>
            <h1 style={{ margin: 0, fontSize: 28, color: '#00796b', fontWeight: 700, textAlign: 'center' }}>Vibe</h1>
            <div style={{ margin: '12px 0 24px 0', color: '#3a6d6d', fontSize: 16, textAlign: 'center' }}>
              Discover things that align with your interests and energy. Explore curated local and virtual activities.
            </div>
            {!allowed ? (
              <div style={{ textAlign: 'center', padding: 24 }}>
                <div style={{ fontWeight: 700 }}>Vibe temporarily unavailable</div>
                <div style={{ color: 'var(--text-muted)' }}>Please check back soon.</div>
              </div>
            ) : (
              <CuratedFeed />
            )}
            <div style={{ marginTop: 16, textAlign: 'center' }}>
              <button style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid #00796b', background: '#e8f7f5', color: '#00796b' }}>Explore more</button>
            </div>
          </div>
        </div>
      </ModeConsentGate>
    </ErrorBoundary>
  );
}

export default VibePage;
