import { Link } from "react-router-dom";
import { useTheme } from "@/theme/useTheme";

export function ModeHeader() {
  const { spacing, fontSize } = useTheme();
  return (
    <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: `${spacing.sm} ${spacing.lg}`, background: 'var(--bg-elevated)', borderBottom: "1px solid var(--border-subtle)" }}>
      <span style={{ fontWeight: 700, fontSize: fontSize.md }}>Trans-Action</span>
      <Link to="/mode-select" style={{ textDecoration: "none", color: '#646cff', fontWeight: 600, fontSize: fontSize.sm }}>
        Switch Mode
      </Link>
    </header>
  );
}
