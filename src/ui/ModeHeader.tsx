
import { Link } from "react-router-dom";

export function ModeHeader() {
  return (
    <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 20px", background: "#f5f5f5", borderBottom: "1px solid #eee" }}>
      <span style={{ fontWeight: 700, fontSize: 18 }}>Trans-Action</span>
      <Link to="/mode-select" style={{ textDecoration: "none", color: "#007bff", fontWeight: 500, fontSize: 16 }}>
        Switch Mode
      </Link>
    </header>
  );
}
