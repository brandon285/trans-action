import { useNavigate } from "react-router-dom";

export default function SettingsScreen() {
  const navigate = useNavigate();
  return (
    <section style={{ padding: 24 }}>
      <h2>Settings</h2>
      <ul style={{ listStyle: "none", padding: 0 }}>
        <li>
          <button onClick={() => navigate("/education")}>Education Center</button>
        </li>
        <li>
          <button onClick={() => navigate("/safety")}>Safety Center</button>
        </li>
      </ul>
      {/* ...existing settings UI... */}
    </section>
  );
}
