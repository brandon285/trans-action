
import React from "react";
import { useTheme } from "../theme/useTheme";
import { motion } from "framer-motion";
import type { HTMLMotionProps } from "framer-motion";

export interface ButtonProps extends Omit<HTMLMotionProps<"button">, "ref"> {
  variant?: "primary" | "secondary" | "accent";
  children: React.ReactNode;
}

export default function Button({ variant = "primary", children, style, ...props }: ButtonProps) {
  const { colors, spacing, radius, fontSize } = useTheme();
  const colorMap = {
    primary: {
      background: colors.primary,
      color: colors.onPrimary,
    },
    secondary: {
      background: colors.secondary,
      color: colors.onSecondary,
    },
    accent: {
      background: colors.accent,
      color: colors.onAccent,
    },
  };
  const { background, color } = colorMap[variant];
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.12 }}
      style={{
        background,
        color,
        fontSize: fontSize.md,
        padding: `${spacing.sm} ${spacing.lg}`,
        border: "none",
        borderRadius: radius.md,
        minHeight: 44,
        minWidth: 44,
        fontWeight: 600,
        cursor: "pointer",
        outline: "none",
        boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
        ...style,
      }}
      {...props}
    >
      {children}
    </motion.button>
  );
}
