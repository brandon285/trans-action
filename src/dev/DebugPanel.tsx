
import { useFeatureStore } from "../feature/featureStore";

export default function DebugPanel() {
  const mode = useFeatureStore((s) => s.mode);
  const features = useFeatureStore((s) => s.features);
  return (
    <div style={{
      position: "fixed",
      bottom: 12,
      right: 12,
      background: "#222",
      color: "#fff",
      padding: 16,
      borderRadius: 8,
      fontSize: 14,
      zIndex: 9999,
      opacity: 0.92,
      pointerEvents: "auto",
      boxShadow: "0 2px 8px rgba(0,0,0,0.18)",
      maxWidth: 320,
    }}>
      <div style={{ fontWeight: 700, marginBottom: 8 }}>[DEV] Debug Panel</div>
      <div>Active mode: <b>{mode}</b></div>
      <div style={{ marginTop: 8 }}>
        <div>Features:</div>
        <ul style={{ margin: 0, paddingLeft: 18 }}>
          {Object.entries(features).map(([key, value]) => (
            <li key={key}>
              <span style={{ fontWeight: 600 }}>{key}</span>: <span>{value}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
