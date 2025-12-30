export default function PremiumBadge({ small }: { small?: boolean }) {
  return (
    <span
      style={{
        display: "inline-block",
        background: "linear-gradient(90deg,#ffd54f,#ffb74d)",
        color: "#222",
        padding: small ? "4px 8px" : "6px 10px",
        borderRadius: 999,
        fontWeight: 700,
        fontSize: small ? 12 : 13,
        boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
      }}
    >
      Premium
    </span>
  );
}