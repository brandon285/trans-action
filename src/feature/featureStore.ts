// Mode-based feature flag system for Trans-Action
import { create } from "zustand";

// 1. Types
export type Mode = "cuffing" | "thirst" | "vibe";
export type FeatureState = "on" | "limited" | "guided" | "off";

// 2. Normalized ModeFeatures interface
// Social UI not yet implemented; flags reserved for future components.
export interface SocialFeatures {
  groups: FeatureState;
  events: FeatureState;
  topics: FeatureState;
  temporaryPresence: FeatureState;
}

export interface ModeFeatures {
  discovery: FeatureState;
  messaging: FeatureState;
  escalation: FeatureState;
  safety: FeatureState;
  social: FeatureState | SocialFeatures;
  pace: FeatureState;
}


// 3. Deep freeze utility with dev-only mutation guard
function deepFreeze<T extends object>(obj: T): T {
  if (obj && typeof obj === 'object' && !Object.isFrozen(obj)) {
    Object.getOwnPropertyNames(obj).forEach((prop) => {
      // @ts-ignore
      const value = obj[prop];
      if (value && typeof value === 'object') deepFreeze(value);
    });
    Object.freeze(obj);
  }
  // In development, wrap in a Proxy to warn on mutation attempts
  // Use import.meta.env.MODE for Vite/React env
  const DEBUG = import.meta.env.DEV;
  if (DEBUG && obj && typeof obj === 'object') {
    return new Proxy(obj, {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      set(_target, prop, _value) {
        // eslint-disable-next-line no-console
        if (DEBUG) {
          // eslint-disable-next-line no-console
          console.warn(`[FeatureFlags] Attempted mutation of feature config property '${String(prop)}'! This is not allowed.`);
        }
        return false;
      },
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      deleteProperty(_target, prop) {
        // eslint-disable-next-line no-console
        if (DEBUG) {
          // eslint-disable-next-line no-console
          console.warn(`[FeatureFlags] Attempted deletion of feature config property '${String(prop)}'! This is not allowed.`);
        }
        return false;
      }
    });
  }
  return obj;
}

// 3. MODE_FEATURES registry (deep frozen)
const RAW_MODE_FEATURES: Record<Mode, ModeFeatures> = {
  cuffing: {
    discovery: "on",
    messaging: "on",
    escalation: "guided",
    safety: "on",
    social: "on",
    pace: "guided",
  },
  thirst: {
    discovery: "limited",
    messaging: "on",
    escalation: "on",
    safety: "limited",
    social: "limited",
    pace: "on",
  },
  vibe: {
    discovery: "on",
    messaging: "limited",
    escalation: "off",
    safety: "guided",
    social: {
      groups: "on",
      events: "on",
      topics: "on",
      temporaryPresence: "on",
    },
    pace: "limited",
  },
};

export const MODE_FEATURES: Record<Mode, ModeFeatures> = {
  cuffing: deepFreeze(RAW_MODE_FEATURES.cuffing),
  thirst: deepFreeze(RAW_MODE_FEATURES.thirst),
  vibe: deepFreeze(RAW_MODE_FEATURES.vibe),
};

// 4. Zustand store
interface FeatureStoreState {
  mode: Mode;
  features: ModeFeatures;
  setMode: (mode: Mode) => void;
}

export const useFeatureStore = create<FeatureStoreState>((set, get) => ({
  mode: "cuffing",
  features: MODE_FEATURES["cuffing"],
  setMode: (mode: Mode) => {
    // Only update features if mode actually changes
    if (get().mode !== mode) {
      set({ mode, features: MODE_FEATURES[mode] });
    }
  },
}));

// Runtime guard: warn if mutation is attempted (dev only)
if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.DEV) {
  Object.values(MODE_FEATURES).forEach((features, i) => {
    if (!Object.isFrozen(features)) {
      // Should never happen, but warn if so
      // eslint-disable-next-line no-console
      if (import.meta.env.DEV) {
        // eslint-disable-next-line no-console
        console.warn(`[FeatureFlags] Mode features at index ${i} are not frozen!`);
      }
    }
    if (typeof features.social === "object" && !Object.isFrozen(features.social)) {
      // eslint-disable-next-line no-console
      if (import.meta.env.DEV) {
        // eslint-disable-next-line no-console
        console.warn(`[FeatureFlags] Social features for mode at index ${i} are not frozen!`);
      }
    }
  });
}

// 5. Usage: useFeatureStore().features
