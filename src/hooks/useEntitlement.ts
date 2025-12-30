import { usePremium } from "@/contexts/PremiumContext";

export type EntitlementFlag = "free" | "premium";

// Centralized entitlement hook. Defaults to 'free' for all users unless premium features are enabled.
export default function useEntitlement() {
  const premium = usePremium();
  const isPremium = Boolean(premium && premium.enabled && Array.isArray(premium.entitlements) && premium.entitlements.includes("premium"));
  const tier: EntitlementFlag = isPremium ? "premium" : "free";
  function has(flag: EntitlementFlag) {
    if (flag === "free") return true;
    if (flag === "premium") return isPremium;
    return false;
  }
  return { tier, isPremium, has } as const;
}

export function useIsPremium() {
  return useEntitlement().isPremium;
}
