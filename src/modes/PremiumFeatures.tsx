// src/modes/PremiumFeatures.tsx
// v4 expansion point: Mode-specific premium features like advanced filters, priority matching, etc.

import React, { useState } from "react";
import PremiumBadge from "@/components/PremiumBadge";
import UpgradeModal from "@/components/UpgradeModal";
import { useIsPremium } from "@/hooks/useEntitlement";
import useModePremium from "@/hooks/useModePremium";

export const PremiumFeatures: React.FC<{ mode: string }> = ({ mode }) => {
  const isPremium = useIsPremium();
  const [open, setOpen] = useState(false);
  const { features } = useModePremium(mode as any);

  return (
    <div style={{ padding: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <h3 style={{ margin: 0 }}>Premium Features (preview)</h3>
        <PremiumBadge small />
      </div>

      {Object.keys(features).length > 0 ? (
        <div style={{ marginTop: 8 }}>
          <ul style={{ margin: 0, paddingLeft: 16 }}>
            {Object.entries(features).map(([key, meta]) => (
              <li key={key} style={{ marginBottom: 6 }}>
                <strong>{key}</strong>
                {meta.description ? ` — ${meta.description}` : null}
                {meta.premium ? <span style={{ marginLeft: 8 }}><PremiumBadge small /></span> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div style={{ marginTop: 8, opacity: 0.9 }}>No mode-specific premium features have been defined yet.</div>
      )}

      <div style={{ marginTop: 12 }}>
        {isPremium ? (
          <div>Premium features enabled for <strong>{mode}</strong> — enjoy enhanced capabilities.</div>
        ) : (
          <div style={{ opacity: 0.9 }}>
            <div>Premium features for <strong>{mode}</strong> are available as an upgrade.</div>
            <div style={{ marginTop: 8 }}>
              <button onClick={() => setOpen(true)} style={{ background: '#ffd54f', padding: '8px 12px', borderRadius: 8, border: 'none', fontWeight: 700 }}>Upgrade to Premium</button>
            </div>
          </div>
        )}
      </div>

      <UpgradeModal open={open} onClose={() => setOpen(false)} />
    </div>
  );
};