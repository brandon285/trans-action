interface CuffingProfile {
  id: string;
  name?: string;
  pronouns?: string;
  photo_url?: string;
  cuffing_prompt?: string;
  cuffing_response?: string;
}

export function CuffingProfileCard({ profile }: { profile: CuffingProfile }) {
  if (!profile) {
    return (
      <div style={{ color: 'var(--accent-primary)', fontSize: 18, textAlign: 'center', padding: 32 }}>
        No connections available right now.
      </div>
    );
  }
  const name = profile.name || "Alex";
  const pronouns = profile.pronouns || "they/them";
  const photoUrl = profile.photo_url;
  const prompt = profile.cuffing_prompt || "Something I’m intentionally working on right now…";
  const response = profile.cuffing_response || "Learning how to slow down and be more present with people.";
  function getInitials(name: string) {
    if (!name) return '?';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  return (
    <div
      style={{
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 16,
        padding: 16,
        maxWidth: 340,
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        boxShadow: '0 0 12px rgba(242,183,5,0.12)',
      }}
    >
      <div
        style={{
          width: 120,
          height: 150,
          borderRadius: 12,
          marginBottom: 18,
          background: '#18181b',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 12 }}
          />
        ) : (
          <span
            style={{
              fontSize: 32,
              color: 'var(--text-muted)',
              fontWeight: 600,
              letterSpacing: 1,
              userSelect: 'none',
              textAlign: 'center',
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(255,255,255,0.04)',
            }}
          >
            {getInitials(name)}
          </span>
        )}
      </div>
      <div style={{ fontWeight: 600, fontSize: 20, color: 'var(--text-primary)', marginBottom: 2 }}>{name}</div>
      <div style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 14 }}>{pronouns}</div>
      <div style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 8, maxWidth: 280, textAlign: 'center', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', lineHeight: 1.6 }}>
        {prompt}
      </div>
      <div style={{ color: 'var(--text-secondary)', fontSize: 15, marginBottom: 0, maxWidth: 280, textAlign: 'center', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical', lineHeight: 1.7 }}>
        {response}
      </div>
    </div>
  );
}
