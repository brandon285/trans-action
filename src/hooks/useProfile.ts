import { useEffect, useState } from "react";

export interface Profile {
  id: string;
  name?: string;
  onboarding_complete?: boolean;
  mode?: string | null;
}

// UI-only profile hook. No Supabase calls; returns mocked/stubbed profile for UI gating.
export default function useProfile() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    // Simulate a light-weight load and fall back to a mock profile
    const stored = (() => {
      try {
        const raw = localStorage.getItem("mock_profile");
        return raw ? (JSON.parse(raw) as Profile) : null;
      } catch (e) {
        return null;
      }
    })();
    const defaultProfile: Profile = stored ?? {
      id: "00000000-0000-0000-0000-000000000000",
      name: "Demo User",
      onboarding_complete: false,
      mode: null,
    };

    const t = window.setTimeout(() => {
      if (!mounted) return;
      setProfile(defaultProfile);
      setLoading(false);
    }, 120);

    return () => {
      mounted = false;
      clearTimeout(t);
    };
  }, []);

  return { profile, loading, error } as const;
}
