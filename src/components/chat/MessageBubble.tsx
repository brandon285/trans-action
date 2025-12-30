

interface MessageBubbleProps {
  message: string;
  incoming?: boolean;
}

function MessageBubble({ message, incoming = false }: MessageBubbleProps) {
  return (
    <div
      style={{
        background: incoming
          ? "rgba(255,255,255,0.04)"
          : "var(--accent-soft)",
        border: incoming
          ? "1px solid var(--border-subtle)"
          : "1px solid rgba(242,183,5,0.35)",
        borderRadius: 14,
        boxShadow: incoming
          ? undefined
          : "0 0 6px var(--accent-glow)",
        color: "var(--text-primary)",
        padding: "12px 18px",
        marginBottom: 10,
        maxWidth: 320,
        alignSelf: incoming ? "flex-start" : "flex-end",
        opacity: 1,
        transform: "translateY(0)",
        transition: "opacity 180ms cubic-bezier(.4,0,.2,1), transform 180ms cubic-bezier(.4,0,.2,1)",
      }}
    >
      {message}
    </div>
  );
}

export default MessageBubble;
