import React from "react";
import { useTheme } from "../theme/useTheme";

export interface CardProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
}

export default function Card({ children, style }: CardProps) {
  const { colors, radius, spacing } = useTheme();
  return (
    <div
      style={{
        background: colors.surface,
        color: colors.onSurface,
        borderRadius: radius.md,
        boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
        padding: spacing.lg,
        margin: spacing.sm,
        minWidth: 220,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
