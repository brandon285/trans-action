import { useState, useRef, useEffect } from "react";
import { useInteractionBlock } from "../../utils/useInteractionBlock";
// TODO: Replace with actual otherUserId from props/context
const OTHER_USER_ID = "other-user-id";
import MessageBubble from "./MessageBubble";

const initialMessages = [
  { message: "Hey! Welcome to Cuffing.", incoming: true },
  { message: "Hi! Excited to be here.", incoming: false },
];

function CuffingChat() {
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  // Replace OTHER_USER_ID with actual user id in real usage
  const blocked = useInteractionBlock(OTHER_USER_ID);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.boxShadow = input
        ? "0 0 8px var(--accent-glow)"
        : "none";
    }
  }, [input]);

  function handleSend() {
    if (blocked) return;
    if (!input.trim()) return;
    setMessages([...messages, { message: input, incoming: false }]);
    setInput("");
  }

  if (blocked) {
    return (
      <div style={{ display: "flex", flexDirection: "column", height: "100%", justifyContent: "center", alignItems: "center" }}>
        <div style={{ color: "#888", fontSize: 16, padding: 32 }}>Interaction unavailable</div>
      </div>
    );
  }
  // ...existing code...
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        background: "var(--bg-primary)",
        padding: "0 0 12px 0",
        justifyContent: "flex-end",
      }}
    >
      <div style={{ flex: 1, overflowY: "auto", padding: "24px 0 0 0" }}>
        {messages.map((msg, i) => (
          <MessageBubble
            key={i}
            message={msg.message}
            incoming={msg.incoming}
          />
        ))}
      </div>
      <div
        style={{
          height: 72,
          background: "rgba(255,255,255,0.03)",
          borderTop: "1px solid var(--border-subtle)",
          display: "flex",
          alignItems: "center",
          padding: "0 18px",
        }}
      >
        <textarea
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Type a message..."
          style={{
            flex: 1,
            background: "transparent",
            color: "var(--text-primary)",
            fontSize: 15,
            border: "none",
            outline: "none",
            resize: "none",
            padding: "10px 0",
            boxShadow: input ? "0 0 8px var(--accent-glow)" : "none",
            transition: "box-shadow 180ms cubic-bezier(.4,0,.2,1)",
          }}
          rows={1}
        />
        <button
          onClick={handleSend}
          style={{
            marginLeft: 12,
            background: "var(--accent-primary)",
            color: "#000",
            border: "none",
            borderRadius: 8,
            fontWeight: 600,
            fontSize: 15,
            padding: "8px 18px",
            cursor: "pointer",
            opacity: input ? 1 : 0.5,
            transition: "opacity 180ms cubic-bezier(.4,0,.2,1)",
          }}
          disabled={!input.trim()}
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default CuffingChat;
