/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import { useModeStore } from "../modes/modeStore";
import { modeConfig } from "../config/modeConfig";
import type { ModeKey } from "../config/modeConfig";

interface PremiumContextValue {
  enabled: boolean;
  entitlements: string[];
}

const PremiumContext = createContext<PremiumContextValue>({
  enabled: false,
  entitlements: [],
});

export function PremiumProvider({ children }: { children: ReactNode }) {
  const mode = useModeStore((s) => s.mode) as ModeKey | null;
  const premium = mode ? modeConfig[mode].premium : { enabled: false, entitlements: [] };
  return (
    <PremiumContext.Provider value={premium}>
      {children}
    </PremiumContext.Provider>
  );
}

export function usePremium() {
  return useContext(PremiumContext);
}
