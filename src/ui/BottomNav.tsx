// ...existing code...

import { useTheme } from "../theme/useTheme";
import { motion } from "framer-motion";
import { useFeatureStore } from "../feature/featureStore";
import { useFeatureGate } from "../feature/useFeatureGate";
import { useModeStore } from "../modes/modeStore";
import { useNavigate } from "react-router-dom";



const baseNavItems = [
  { key: "home", label: "Home", icon: "🏠", variant: "primary" },
  { label: "Search", icon: "🔍", variant: "secondary", feature: "discovery", route: "/app/search" },
  { label: "Profile", icon: "👤", variant: "accent", route: "/app/profile" },
];

export default function BottomNav() {
  const { colors, spacing, radius } = useTheme();
  const features = useFeatureStore((s) => s.features);
  const mode = useModeStore((s) => s.mode);
  const navigate = useNavigate();
  function navigateHome() {
    if (mode) navigate(`/${mode}`);
    else navigate('/mode-select');
  }

  // Precompute feature gates (call hooks unconditionally)
  const discoveryGate = useFeatureGate(features.discovery);

  // Add Vibe Social nav only in Vibe mode
  const navItems = mode === "vibe"
    ? [
        ...baseNavItems,
        { label: "Vibe", icon: "🌐", variant: "vibe", route: "/app/vibe-social" },
      ]
    : baseNavItems;

  return (
    <nav
      style={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        background: colors.surface,
        color: colors.onSurface,
        display: "flex",
        justifyContent: "space-evenly",
        alignItems: "center",
        height: `calc(${spacing.xl} + 12px)`,
        borderTopLeftRadius: radius.md,
        borderTopRightRadius: radius.md,
        boxShadow: "0 -2px 8px rgba(0,0,0,0.06)",
        zIndex: 10,
        padding: `6px 0`,
        gap: spacing.md,
      }}
      aria-label="Primary navigation"
    >
      {navItems.map((item) => {
        // Feature gating for discovery (Search)
        if (item.feature === "discovery" && !discoveryGate) {
          return null;
        }
        return (
          <motion.button
            key={item.label}
            whileTap={{ scale: 0.96, opacity: 0.92 }}
            transition={{ duration: 0.12 }}
            style={{
              background: "none",
              border: "none",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              minWidth: 64,
              minHeight: 48,
              padding: spacing.sm,
              borderRadius: radius.md,
              color: colors.onSurface,
              fontSize: 18,
              cursor: "pointer",
              outline: "none",
              gap: 2,
            }}
            aria-label={item.label}
            onClick={() => item.key === "home" ? navigateHome() : (item.route && navigate(item.route))}
          >
            <span style={{ fontSize: 22, lineHeight: 1 }}>{item.icon}</span>
            <span style={{ fontSize: 12, marginTop: 2 }}>{item.label}</span>
          </motion.button>
        );
      })}
    </nav>
  );
}
