import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/lib/supabaseClient";
import { useModeStore } from "@/modes/modeStore";

const menuItems = [
  { key: "home", label: "Home", icon: "🏠" },
  { label: "Mode Select", icon: "🔀", route: "/mode-select" },
  { label: "Education", icon: "📚", route: "/education" },
  { label: "Safety", icon: "🛡️", route: "/safety" },
  { label: "Guidelines", icon: "📖", route: "/education" },
  { label: "Settings", icon: "⚙️", route: "/settings" },
  { label: "Dev: Test Profiles", icon: "🧪", route: "/dev/test-profiles" },
];

export default function SideMenu({ expanded: expandedProp, onToggle }: { expanded?: boolean; onToggle?: (v: boolean) => void }) {
  const [expandedState, setExpandedState] = useState(true);
  const expanded = expandedProp ?? expandedState;
  const setExpanded = (v: boolean) => {
    if (onToggle) onToggle(v);
    else setExpandedState(v);
  };
  const navigate = useNavigate();
  const location = useLocation();
  const mode = useModeStore((s) => s.mode);

  async function handleLogout() {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      // ignore: sign out fallback
    }
    window.location.href = "/login";
  }

  function navigateHome() {
    if (mode) navigate(`/${mode}`);
    else navigate('/mode-select');
  }

  return (
    <nav
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        height: "100vh",
        width: expanded ? 200 : 64,
        background: "#181c24",
        color: "#fff",
        display: "flex",
        flexDirection: "column",
        alignItems: expanded ? "flex-start" : "center",
        borderRight: "1px solid #23283a",
        zIndex: 100,
        transition: "width 0.2s cubic-bezier(.4,0,.2,1)",
      }}
    >
      <button
        aria-label={expanded ? "Collapse menu" : "Expand menu"}
        onClick={() => setExpanded(!expanded)}
        style={{
          margin: expanded ? "16px 0 24px 16px" : "16px 0 24px 0",
          background: "none",
          border: "none",
          color: "#fff",
          fontSize: 22,
          cursor: "pointer",
          alignSelf: expanded ? "flex-start" : "center",
        }}
      >
        {expanded ? "⏴" : "⏵"}
      </button>
      <ul style={{ listStyle: "none", padding: 0, width: "100%" }}>
        {menuItems.map((item) => (
          <li key={item.label} style={{ width: "100%" }}>
            <button
              onClick={() => item.key === "home" ? navigateHome() : (item.route && navigate(item.route))}
              style={{
                display: "flex",
                alignItems: "center",
                width: "100%",
                background: item.route && location.pathname === item.route ? "#23283a" : "none",
                border: "none",
                color: "#fff",
                padding: expanded ? "12px 16px" : "12px 0",
                fontSize: 16,
                cursor: "pointer",
                outline: "none",
                transition: "background 0.15s cubic-bezier(.4,0,.2,1)",
              }}
            >
              <span style={{ fontSize: 22, width: 32, textAlign: "center" }}>{item.icon}</span>
              {expanded && <span style={{ marginLeft: 12 }}>{item.label}</span>}
            </button>
          </li>
        ))}
        {import.meta.env.DEV === true && (
          <li style={{ width: "100%" }}>
            <button
              onClick={() => navigate("/dev/test-profiles")}
              style={{
                display: "flex",
                alignItems: "center",
                width: "100%",
                background: location.pathname === "/dev/test-profiles" ? "#23283a" : "none",
                color: "#fff",
                border: "none",
                padding: expanded ? "12px 16px" : "12px 0",
                fontSize: 18,
                cursor: "pointer",
                outline: "none",
                textAlign: expanded ? "left" : "center",
              }}
            >
              <span style={{ marginRight: expanded ? 12 : 0 }}>🧪</span>
              {expanded && "Dev: Test Profiles"}
            </button>
          </li>
        )}
        <li style={{ width: "100%", marginTop: "auto" }}>
          <button
            onClick={handleLogout}
            style={{
              display: "flex",
              alignItems: "center",
              width: "100%",
              background: "none",
              border: "none",
              color: "#fff",
              padding: expanded ? "12px 16px" : "12px 0",
              fontSize: 16,
              cursor: "pointer",
              outline: "none",
            }}
          >
            <span style={{ fontSize: 22, width: 32, textAlign: "center" }}>🚪</span>
            {expanded && <span style={{ marginLeft: 12 }}>Log out</span>}
          </button>
        </li>
      </ul>
    </nav>
  );
}
