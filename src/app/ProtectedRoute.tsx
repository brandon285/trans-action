import { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../authStore";
import { supabase } from "@/lib/supabaseClient";

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { hydrated, session } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectGuard = useRef(false);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [profile, setProfile] = useState<{ onboarding_complete: boolean | null; mode: string | null } | null>(null);

  // DEV shortcut: allow disabling auth gating for local development
  if (import.meta.env.DEV && import.meta.env.VITE_DEV_DISABLE_AUTH === 'true') {
    // eslint-disable-next-line no-console
    console.debug('[ProtectedRoute] DEV auth disabled via VITE_DEV_DISABLE_AUTH — mounting children without auth.');
    return <>{children}</>;
  }

  useEffect(() => {
    if (!hydrated) return; // Wait for auth hydration
    // Fetch profile read-only state (onboarding_complete + mode) once per session
    async function fetchProfileState() {
      setProfileLoaded(false);
      if (!session?.user?.id) {
        setProfile(null);
        setProfileLoaded(true);
        return;
      }
      try {
        const { data } = await supabase
          .from('profiles')
          .select('onboarding_complete, mode')
          .eq('id', session.user.id)
          .maybeSingle();
        setProfile({ onboarding_complete: data?.onboarding_complete ?? false, mode: data?.mode ?? null });
      } catch (e) {
        // On error, treat as loaded but with nulls so downstream logic falls back to mode-select
        // eslint-disable-next-line no-console
        console.warn('[ProtectedRoute] Failed to load profile state:', e);
        setProfile({ onboarding_complete: false, mode: null });
      } finally {
        setProfileLoaded(true);
      }
    }
    fetchProfileState();
  }, [hydrated, session]);

  useEffect(() => {
    if (!hydrated) return; // Wait for auth hydration
    // Wait until profile is loaded before making routing decisions
    if (!profileLoaded) return;
    // Only allow one redirect per navigation intent
    if (redirectGuard.current) return;

    // Guard: If not authenticated, redirect to login
    if (!session && location.pathname !== "/login") {
      redirectGuard.current = true;
      navigate("/login", { replace: true });
      return;
    }

    // If authenticated, enforce canonical flow based on profile state (read-only)
    if (session) {
      const onboardingComplete = profile?.onboarding_complete ?? false;
      const selectedMode = profile?.mode ?? null;

      // 1) If onboarding not complete -> onboarding
      if (!onboardingComplete && location.pathname !== "/onboarding") {
        redirectGuard.current = true;
        navigate("/onboarding", { replace: true });
        return;
      }

      // 2) Else if no mode -> mode-select
      if (onboardingComplete && !selectedMode && location.pathname !== "/mode-select") {
        redirectGuard.current = true;
        navigate("/mode-select", { replace: true });
        return;
      }

      // 3) Else -> go to /{mode} when not already there
      if (onboardingComplete && selectedMode) {
        const expectedPath = `/${selectedMode}`;
        if (!location.pathname.startsWith(expectedPath)) {
          // Allow short-lived overrides coming from a splash navigation (sessionStorage.modeOverride)
          try {
            const attemptedMode = (location.pathname.split('/')[1] || '').toLowerCase();
            const raw = sessionStorage.getItem('modeOverride');
            if (raw) {
              const parsed = JSON.parse(raw);
              const age = Date.now() - (parsed.ts || 0);
              const TTL = 10000; // 10s
              if (parsed.mode && parsed.mode === attemptedMode && age <= TTL) {
                // eslint-disable-next-line no-console
                console.debug('[ProtectedRoute] Mode override present for', parsed.mode, 'age(ms):', age, '-- allowing explicit navigation');
                sessionStorage.removeItem('modeOverride');
                return; // allow mounting requested mode
              } else if (parsed.mode && age > TTL) {
                // expired — remove
                sessionStorage.removeItem('modeOverride');
                // eslint-disable-next-line no-console
                console.debug('[ProtectedRoute] Mode override expired for', parsed.mode, 'age(ms):', age);
              }
            }
          } catch (e) {
            // ignore sessionStorage errors
          }

          redirectGuard.current = true;
          navigate(expectedPath, { replace: true });
          return;
        }
      }
    }

    // Reset guard on location change
    redirectGuard.current = false;
  }, [hydrated, session, profileLoaded, profile, navigate, location.pathname]);

  if (!hydrated) return null;
  return <>{children}</>;
}
