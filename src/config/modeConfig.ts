
// Centralized mode configuration for the app

export const MODES = {
  CUFFING: "cuffing",
  THIRST: "thirst",
  VIBE: "vibe",
} as const;

export type ModeKey = typeof MODES[keyof typeof MODES];

interface ModeConfig {
  displayName: string;
  description: string;
  consent: {
    required: boolean;
    consentText: string;
  };
  education: {
    introModuleId: string;
    allowedModules: string[];
  };
  safety: {
    enforcementLevel: "strict" | "moderate" | "contextual";
    reportCategories: string[];
  };
  overlays: {
    preInteractionText: string;
  };
  premium: {
    enabled: boolean;
    entitlements: string[];
  };
  // Optional map of mode-scoped features that can be individually flagged as premium.
  // The shape allows future descriptions or metadata to be attached per feature.
  premiumFeatures?: Record<string, { premium: boolean; description?: string }>;
}

export const modeConfig: Record<ModeKey, ModeConfig> = {
  cuffing: {
    displayName: "Cuffing Mode",
    description: "For users seeking committed, long-term connections.",
    consent: {
      required: true,
      consentText: "I agree to engage respectfully and seek meaningful connections.",
    },
    education: {
      introModuleId: "cuffing-intro",
      allowedModules: ["relationship-basics", "communication", "boundaries"],
    },
    safety: {
      enforcementLevel: "strict",
      reportCategories: ["harassment", "inappropriate content", "scam"],
    },
    overlays: {
      preInteractionText: "Remember: Respect and honesty are key in Cuffing Mode.",
    },
    premium: {
      enabled: true,
      entitlements: ["priority-matching", "profile-boost"],
    },
    premiumFeatures: {
      "priority-matching": { premium: true, description: "Priority in matching queue" },
      "profile-boost": { premium: true, description: "Boost your profile for increased exposure" },
      "advanced-filters": { premium: false, description: "Advanced search filters (planned)" },
    },
  },
  thirst: {
    displayName: "Thirst Mode",
    description: "For users interested in casual, flirty, or short-term interactions.",
    consent: {
      required: true,
      consentText: "I acknowledge and respect boundaries in all interactions.",
    },
    education: {
      introModuleId: "thirst-intro",
      allowedModules: ["flirting-101", "safe-meeting", "consent"],
    },
    safety: {
      enforcementLevel: "moderate",
      reportCategories: ["harassment", "unwanted advances", "spam"],
    },
    overlays: {
      preInteractionText: "Consent and fun go hand in hand in Thirst Mode.",
    },
    premium: {
      enabled: true,
      entitlements: ["see-who-liked-you", "unlimited-likes"],
    },
    premiumFeatures: {
      "see-who-liked-you": { premium: true, description: "See who liked you" },
      "unlimited-likes": { premium: true, description: "Unlimited likes" },
    },
  },
  vibe: {
    displayName: "Vibe Mode",
    description: "For users open to making friends, networking, or exploring without labels.",
    consent: {
      required: false,
      consentText: "I will be open-minded and respectful to all participants.",
    },
    education: {
      introModuleId: "vibe-intro",
      allowedModules: ["networking", "icebreakers", "group-activities"],
    },
    safety: {
      enforcementLevel: "contextual",
      reportCategories: ["disrespect", "spam", "off-topic"],
    },
    overlays: {
      preInteractionText: "Explore and connect freely in Vibe Mode.",
    },
    premium: {
      enabled: false,
      entitlements: [],
    },
    premiumFeatures: {},
  },
};
