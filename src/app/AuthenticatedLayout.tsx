import React, { useState } from "react";
import SideMenu from "../components/SideMenu";

export default function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const [menuExpanded, setMenuExpanded] = useState(true);
  const contentMargin = menuExpanded ? 200 : 64;

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <SideMenu expanded={menuExpanded} onToggle={setMenuExpanded} />
      <div style={{ flex: 1, marginLeft: contentMargin, background: "#10131a" }}>
        {children}
      </div>
    </div>
  );
}
