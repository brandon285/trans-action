import type { FeatureState } from "./featureStore";

/**
 * Feature gating utility for UI elements.
 * @param feature FeatureState or boolean
 * @returns boolean - true if the feature is enabled for rendering
 */
export function useFeatureGate(feature: FeatureState | boolean): boolean {
  if (typeof feature === "boolean") return feature;
  switch (feature) {
    case "on":
    case "limited":
    case "guided":
      return true;
    case "off":
    default:
      return false;
  }
}
