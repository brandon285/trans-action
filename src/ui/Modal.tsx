import React from "react";
import { useTheme } from "../theme/useTheme";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export default function Modal({ open, onClose, children }: ModalProps) {
  const { colors, zIndex, radius, spacing } = useTheme();
  if (!open) return null;
  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        background: "rgba(0,0,0,0.32)",
        zIndex: zIndex.modal,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div
        style={{
          background: colors.surface,
          color: colors.onSurface,
          borderRadius: radius.lg,
          minWidth: 320,
          maxWidth: "90vw",
          padding: spacing.lg,
          boxShadow: "0 4px 24px rgba(0,0,0,0.12)",
        }}
        onClick={e => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}
