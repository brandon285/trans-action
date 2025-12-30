import React from "react";
import { useTheme } from "../theme/useTheme";

export default function PageHeader({ title, subtitle, icon }: { title: string; subtitle?: string; icon?: React.ReactNode }) {
  const { spacing, fontSize } = useTheme();
  return (
    <header style={{ marginBottom: spacing.lg }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: spacing.md }}>
        {icon && <div style={{ fontSize: fontSize.xl }}>{icon}</div>}
        <h1 style={{ margin: 0, fontSize: fontSize.xl, fontWeight: 800 }}>{title}</h1>
      </div>
      {subtitle && <div style={{ marginTop: spacing.sm, color: 'var(--text-muted)', fontSize: fontSize.md }}>{subtitle}</div>}
    </header>
  );
}