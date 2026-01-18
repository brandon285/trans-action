import React, { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useAuthStore } from "../authStore";
import { useModeStore } from "../modes/modeStore";
import { signInWithEmail } from "../lib/authProvider";
import { useNavigate } from "react-router-dom";

export function LoginPage() {
  const { session } = useAuth();
  const { hydrated, session: storeSession } = useAuthStore();
  const mode = useModeStore((s) => s.mode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // If already authenticated, redirect to mode (or mode-select)
  useEffect(() => {
    if (!hydrated) return;
    const activeSession = storeSession ?? session;
    if (activeSession) {
      if (mode) navigate(`/${mode}`, { replace: true });
      else navigate(`/mode-select`, { replace: true });
    }
  }, [hydrated, storeSession, session, mode, navigate]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const result = await signInWithEmail(email, password);
    if (result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }
    setLoading(false);
    // After successful login, send the user to mode selection so they explicitly pick their initial mode
    navigate('/mode-select', { replace: true });
  }

  return (
    <div style={{ maxWidth: 320, margin: "48px auto", padding: 24, border: "1px solid #ccc", borderRadius: 8 }}>
      <h2>Login</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
          style={{ width: "100%", marginBottom: 12 }}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
          style={{ width: "100%", marginBottom: 12 }}
        />
        <button type="submit" disabled={loading} style={{ width: "100%" }}>
          {loading ? "Logging in..." : "Log In"}
        </button>
        {error && <div style={{ color: "red", marginTop: 12 }}>{error}</div>}
      </form>
    </div>
  );
}
