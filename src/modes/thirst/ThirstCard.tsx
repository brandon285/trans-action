import React from "react";

export interface ThirstProfile {
  id: string;
  name: string;
  tagline?: string;
}

import Card from "@/ui/Card";

export const ThirstCard: React.FC<{ profile: ThirstProfile }> = ({ profile }) => {
  return (
    <Card style={{ maxWidth: 540, margin: '0 auto' }}>
      <div style={{ width: 140, height: 140, margin: '0 auto 14px', borderRadius: 14, background: 'linear-gradient(135deg,#ffb74d,#ff8a65)', boxShadow: 'inset 0 -8px 18px rgba(0,0,0,0.08)' }} aria-hidden="true" />
      <div style={{ fontSize: 22, fontWeight: 800, color: '#2b1200', textAlign: 'center' }}>{profile.name}</div>
      {profile.tagline && <div style={{ color: 'rgba(43,18,0,0.6)', marginTop: 8, textAlign: 'center' }}>{profile.tagline}</div>}
      <div style={{ marginTop: 12, color: 'rgba(43,18,0,0.5)', fontSize: 13, textAlign: 'center' }}>Quick, playful, and short-lived interactions — coming soon.</div>
    </Card>
  );
};

export default ThirstCard;
