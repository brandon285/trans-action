import React from "react";

import Card from "@/ui/Card";

export const EduCard: React.FC<{ icon?: React.ReactNode; title: string; description?: string }> = ({ icon, title, description }) => {
  return (
    <Card style={{ minHeight: 120, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
      <div style={{ fontSize: 32 }}>{icon ?? '📘'}</div>
      <div>
        <div style={{ fontWeight: 700, marginBottom: 6 }}>{title}</div>
        {description && <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>{description}</div>}
      </div>
    </Card>
  );
};

export default EduCard;
