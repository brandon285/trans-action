

import { useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useMode } from "../modes/ModeContext";
import ScreenContainer from "./ScreenContainer";

export default function Splash() {
  const { mode } = useMode();
  const navigate = useNavigate();
  const location = useLocation();
  const hasNavigated = useRef(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    // Only run on splash route
    if (location.pathname !== "/") return;
    if (hasNavigated.current) return;
    timerRef.current = window.setTimeout(() => {
      if (hasNavigated.current) return;
      // Route to gate which enforces auth/onboarding/mode selection
      navigate('/gate', { replace: true });
      hasNavigated.current = true;
    }, 700);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, mode]);

  return (
    <ScreenContainer>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <div style={{ fontSize: 52 }}>🔮</div>
        <div style={{ fontSize: 28, fontWeight: 800 }}>Trans-Action</div>
        <div style={{ color: 'rgba(255,255,255,0.8)' }}>Routing and state checks in progress…</div>
      </div>
    </ScreenContainer>
  );
}
