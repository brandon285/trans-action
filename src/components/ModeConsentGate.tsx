import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { getUserId } from "../lib/userUtils";
import { hasAcceptedModeConsent, recordModeConsent } from "../utils/modeConsent";
import { ModeConsentModal } from "../components/ModeConsentModal";
import { MODES } from "../config/modeConfig";

interface ModeConsentGateProps {
  mode: typeof MODES[keyof typeof MODES];
  children: React.ReactNode;
}

export const ModeConsentGate: React.FC<ModeConsentGateProps> = ({ mode, children }) => {
  const DEV = import.meta.env.DEV;
  const [checked, setChecked] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let mounted = true;
    async function check() {
      try {
        console.debug('[ModeConsentGate] check start');
        const uid = await getUserId();
        console.debug('[ModeConsentGate] getUserId ->', uid);
        setUserId(uid);
        if (!uid) {
          if (DEV) {
            console.debug('[ModeConsentGate] DEV: no uid — skipping redirect and accepting mode for dev');
            if (mounted) {
              setAccepted(true);
              setChecked(true);
            }
            return;
          }
          // Not logged in, redirect to login
          navigate('/login', { state: { from: location } });
          return;
        }
        const ok = await hasAcceptedModeConsent(uid, mode);
        console.debug('[ModeConsentGate] hasAcceptedModeConsent ->', ok);
        if (mounted) {
          setAccepted(ok);
          setChecked(true);
        }
      } catch (err) {
        console.debug('[ModeConsentGate] consent check error', err);
        if (mounted) setChecked(true);
      }
    }
    check();
    return () => { mounted = false; };
  }, [mode, navigate, location]);

  if (!checked) {
    return (
      <div style={{ padding: 24, color: '#E8ECFF' }}>
        Loading Cuffing…
      </div>
    );
  }
  if (!accepted && userId) {
    return (
      <ModeConsentModal
        mode={mode}
        onAccept={async () => {
          await recordModeConsent(userId, mode);
          setAccepted(true);
        }}
      />
    );
  }
  return <>{children}</>;
};
