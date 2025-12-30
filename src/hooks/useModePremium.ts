import { modeConfig } from "@/config/modeConfig";
import type { ModeKey } from "@/config/modeConfig";

export type ModeFeatureMeta = { premium: boolean; description?: string };

// Hook to expose mode-scoped feature metadata (which features are considered premium in that mode).
// NOTE: This is read-only and does not perform any enforcement — it's for discovery/UI only.
export default function useModePremium(mode?: ModeKey | string) {
  const modeKey = typeof mode === "string" ? (mode as ModeKey) : mode;
  if (!modeKey || !(modeKey in modeConfig)) {
    return {
      features: {} as Record<string, ModeFeatureMeta>,
      isPremiumFeature: (_: string) => false,
      premiumFeatureList: [] as string[],
      hasPremiumFeatures: false,
    } as const;
  }

  const cfg = modeConfig[modeKey as ModeKey];
  const features = cfg?.premiumFeatures ?? ({} as Record<string, ModeFeatureMeta>);
  const premiumFeatureList = Object.entries(features).filter(([, v]) => v.premium).map(([k]) => k);

  function isPremiumFeature(featureKey: string) {
    return Boolean(features[featureKey]?.premium);
  }

  return {
    features,
    isPremiumFeature,
    premiumFeatureList,
    hasPremiumFeatures: premiumFeatureList.length > 0,
  } as const;
}

export function isFeaturePremiumGlobally(mode: ModeKey, featureKey: string) {
  return Boolean(modeConfig[mode]?.premiumFeatures?.[featureKey]?.premium);
}
