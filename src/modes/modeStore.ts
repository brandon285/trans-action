import { create } from "zustand";
import { useFeatureStore } from "../feature/featureStore";
const DEBUG = import.meta.env.DEV;

export type Mode = "cuffing" | "thirst" | "vibe";

export interface ModeState {
  mode: Mode | null;
  setMode: (mode: Mode) => void;
}

function persistMode(mode: Mode | null) {
  if (mode) localStorage.setItem("activeMode", mode);
  else localStorage.removeItem("activeMode");
}

// Removed old getInitialMode logic for legacy mode names
function getInitialMode(): Mode | null {
  const m = localStorage.getItem("activeMode");
  if (m === "cuffing" || m === "thirst" || m === "vibe") return m as Mode;
  return null;
}

export const useModeStore = create<ModeState>((set) => ({
  mode: getInitialMode(),
  setMode: (mode: Mode) => {
    persistMode(mode);
    if (DEBUG) {
      // eslint-disable-next-line no-console
      console.log("Mode selected:", mode);
    }
    set({ mode });
    // Wire: update safety defaults based on feature flags
    const features = useFeatureStore.getState().features;
    if (features.safety === "on" || features.safety === "guided") {
      // Activate safety defaults (logic placeholder)
      // e.g., set({ safetyActive: true });
    } else {
      // Deactivate safety defaults (logic placeholder)
      // e.g., set({ safetyActive: false });
    }
  },
}));
