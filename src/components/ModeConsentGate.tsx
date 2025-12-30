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
  const [checked, setChecked] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let mounted = true;
    async function check() {
      const uid = await getUserId();
      setUserId(uid);
      if (!uid) {
        // Not logged in, redirect to login
        navigate("/login", { state: { from: location } });
        return;
      }
      const ok = await hasAcceptedModeConsent(uid, mode);
      if (mounted) {
        setAccepted(ok);
        setChecked(true);
      }
    }
    check();
    return () => { mounted = false; };
  }, [mode, navigate, location]);

  if (!checked) return null;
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
