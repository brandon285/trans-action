import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabaseClient";
const DEBUG = import.meta.env.DEV;
import ScreenContainer from "@/ui/ScreenContainer";
import { MODES, modeConfig, type ModeKey } from "@/config/modeConfig";
import OnboardingHero from './OnboardingHero'
import { useAuth } from "@/contexts/AuthContext";
import { ensureProfile } from "@/lib/profileBootstrap";
import { EducationCenter } from "@/components/EducationCenter";
import { setLocalOnboardingComplete } from "@/utils/localOnboarding";

/**
 * Canonical onboarding flow (v3)
 * Steps (strict order):
 * 1) ModeSelection
 * 2) ConsentAcknowledgement
 * 3) ProfileCreation (minimal)
 * 4) SafetyOrientation (read-only)
 * 5) EducationOrientation (read-only)
 * 6) Completion (persist onboarding_complete)
 */

export type OnboardingStep =
  | "mode"
  | "consent"
  | "profile"
  | "safety"
  | "education"
  | "complete";

const STEPS: OnboardingStep[] = ["mode", "consent", "profile", "safety", "education", "complete"];

export default function OnboardingFlow() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stepIndex, setStepIndex] = useState(0);
  const [selectedMode, setSelectedMode] = useState<ModeKey | null>(null);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [safetyAck, setSafetyAck] = useState(false);
  const [educationAck, setEducationAck] = useState(false);
  const storageKey = user ? `onboarding:${user.id}:state` : null;

  // Initialize from saved state if present (resume support)
  useEffect(() => {
    async function init() {
      if (!user) {
        navigate('/login', { replace: true });
        return;
      }
      // Attempt to load stored partial state
      if (storageKey) {
        try {
          const raw = localStorage.getItem(storageKey);
          if (raw) {
            const parsed = JSON.parse(raw);
            setStepIndex(parsed.stepIndex ?? 0);
            setSelectedMode(parsed.selectedMode ?? null);
            setConsentAccepted(parsed.consentAccepted ?? false);
            setProfileName(parsed.profileName ?? "");
            setSafetyAck(parsed.safetyAck ?? false);
            setEducationAck(parsed.educationAck ?? false);
          }
        } catch (e) {
          // ignore
        }
      }
      setLoading(false);
    }
    init();
  }, [user, storageKey, navigate]);

  // Persist partial state to localStorage to support resume
  useEffect(() => {
    if (!storageKey) return;
    const data = {
      stepIndex,
      selectedMode,
      consentAccepted,
      profileName,
      safetyAck,
      educationAck,
    };
    localStorage.setItem(storageKey, JSON.stringify(data));
  }, [storageKey, stepIndex, selectedMode, consentAccepted, profileName, safetyAck, educationAck]);

  // Helpers for advancing/retreating
  function next() {
    if (stepIndex < STEPS.length - 1) setStepIndex((s) => s + 1);
  }
  function back() {
    if (stepIndex > 0) setStepIndex((s) => s - 1);
  }

  // Step-specific actions
  async function completeModeSelection() {
    if (!selectedMode) return;
    // Ensure profile exists (created at auth bootstrap); then update mode on profile
    const ensured = await ensureProfile();
    if (!ensured.ok) return;
    const payload = { mode: selectedMode };
    // TEMP LOG: inspect what we're sending to the backend
    // eslint-disable-next-line no-console
    console.log('PROFILE UPDATE PAYLOAD', payload);
    if (selectedMode) {
      const { data, error } = await supabase.from('profiles').update(payload).eq('id', user!.id);
      if (error) {
        // Log helpful info for devs
        // eslint-disable-next-line no-console
        console.warn('[OnboardingFlow] completeModeSelection: profile update failed', error);
        if ((error as any)?.status === 400 || (error.message && /column/i.test(error.message))) {
          // eslint-disable-next-line no-console
          console.warn('[OnboardingFlow] This may indicate missing profile columns (`mode`/`onboarding_complete`). Run `supabase_add_onboarding_columns.sql`.');
        }
      } else if (DEBUG) {
        // eslint-disable-next-line no-console
        console.log('[OnboardingFlow] completeModeSelection: profile updated', data);
      }
    }
    // Advance
    next();
  }

  async function acceptConsent() {
    if (!selectedMode) return;
    // Persist consent using existing table (idempotent upsert to avoid duplicates)
    const { data, error } = await supabase.from('user_mode_consent').upsert({ user_id: user!.id, mode: selectedMode }, { onConflict: 'user_id,mode' });
    if (error) {
      // If this is a permissions/RLS issue (403), allow the UI to proceed and record acceptance locally
      const errAny = error as any;
      if ((errAny?.status === 403) || /permission|forbidden/i.test(errAny?.message ?? '')) {
        // eslint-disable-next-line no-console
        console.warn('[OnboardingFlow] acceptConsent: permission denied when persisting consent; proceeding locally', errAny);
        setConsentAccepted(true);
        next();
        return;
      }
      // For other errors, stop and surface the warning
      // eslint-disable-next-line no-console
      console.warn('[OnboardingFlow] acceptConsent: failed to persist consent', error);
      return;
    } else if (DEBUG) {
      // eslint-disable-next-line no-console
      console.log('[OnboardingFlow] acceptConsent: consent recorded', data);
    }
    setConsentAccepted(true);
    next();
  }

  async function submitProfile() {
    if (!profileName || !selectedMode) return;
    await ensureProfile();
    const payload = { name: profileName.trim(), mode: selectedMode };
    // TEMP LOG: inspect what we're sending to the backend
    // eslint-disable-next-line no-console
    console.log('PROFILE UPDATE PAYLOAD', payload);
    if (payload.name || payload.mode) {
      const { data, error } = await supabase.from('profiles').update(payload).eq('id', user!.id);
      if (error) {
        // eslint-disable-next-line no-console
        console.warn('[OnboardingFlow] submitProfile: profile update failed', error);
        if ((error as any)?.status === 400 || (error.message && /column/i.test(error.message))) {
          // eslint-disable-next-line no-console
          console.warn('[OnboardingFlow] This may indicate missing profile columns (`mode`/`onboarding_complete`). Run `supabase_add_onboarding_columns.sql`.');
        }
      } else if (DEBUG) {
        // eslint-disable-next-line no-console
        console.log('[OnboardingFlow] submitProfile: profile updated', data);
      }
    }
    next();
  }

  function acknowledgeSafety() {
    setSafetyAck(true);
    next();
  }

  function acknowledgeEducation() {
    setEducationAck(true);
    next();
  }

  async function finish() {
    // Persist onboarding_complete flag on profile
    await ensureProfile();
    const payload = { onboarding_complete: true };
    // TEMP LOG: inspect what we're sending to the backend
    // eslint-disable-next-line no-console
    console.log('PROFILE UPDATE PAYLOAD', payload);
    try {
      if (user && user.id) {
        await supabase.from('profiles').update(payload).eq('id', user!.id);
      } else {
        // eslint-disable-next-line no-console
        console.warn('[OnboardingFlow] finish(): no user id available, skipping profile update');
      }
    } catch (e) {
      // Supabase write failed (schema or RLS issue). Fall back to a local session-safe flag so onboarding doesn't loop.
      // eslint-disable-next-line no-console
      console.warn('[OnboardingFlow] Onboarding completion update failed, falling back to local flag', e);
      if (user && user.id) setLocalOnboardingComplete(user!.id);
    }
    // Regardless of server success, set local flag so the UI gate won't loop when server is flaky
    if (user && user.id) setLocalOnboardingComplete(user!.id);
    // Clear stored state
    if (storageKey) localStorage.removeItem(storageKey);
    // Redirect to chosen mode home or mode-select
    if (selectedMode) navigate(`/${selectedMode}`, { replace: true });
    else navigate('/mode-select', { replace: true });
  }

  if (loading) return null;

  const currentStep = STEPS[stepIndex];

  return (
    <ScreenContainer>
      <div style={{ maxWidth: 720, margin: '24px auto' }}>
        <h2>Welcome — Onboarding</h2>
        <div style={{ marginBottom: 12, color: '#666' }}>Please complete the steps below to get started. You can't skip steps and we'll resume if you refresh.</div>

        {/* Hero */}
        <OnboardingHero mode={selectedMode} />

        {/* Step content */}
        {currentStep === 'mode' && (
          <div>
            <h3>1. Choose a mode</h3>
            <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
              {Object.values(MODES).map((m) => {
                const key = m as ModeKey;
                return (
                  <button key={key} onClick={() => setSelectedMode(key)} style={{ padding: 12, minWidth: 140, border: selectedMode === key ? '2px solid #1976d2' : '1px solid #ddd', borderRadius: 8 }}>
                    {key}
                  </button>
                );
              })}
            </div>
            <div style={{ marginTop: 12 }}>
              <button disabled={!selectedMode} onClick={completeModeSelection} style={{ padding: '8px 16px', marginRight: 8 }}>Continue</button>
            </div>
          </div>
        )}

        {currentStep === 'consent' && (
          <div>
            <h3>2. Acknowledge consent</h3>
            <div style={{ marginTop: 8 }}>{selectedMode && `Please accept the consent for ${selectedMode}.`}</div>
            <div style={{ marginTop: 12 }}>
              <button onClick={acceptConsent} style={{ padding: '8px 16px' }}>I Accept</button>
            </div>
          </div>
        )}

        {currentStep === 'profile' && (
          <div>
            <h3>3. Create your profile (minimal)</h3>
            <div style={{ marginTop: 8 }}>
              <label>Display name</label>
              <input value={profileName} onChange={(e) => setProfileName(e.target.value)} style={{ display: 'block', width: '100%', padding: 8, marginTop: 6 }} />
            </div>
            <div style={{ marginTop: 12 }}>
              <button onClick={submitProfile} disabled={!profileName} style={{ padding: '8px 16px' }}>Save</button>
            </div>
          </div>
        )}

        {currentStep === 'safety' && (
          <div>
            <h3>4. Safety orientation</h3>
            <div style={{ marginTop: 8 }}>
              <div style={{ fontWeight: 700 }}>Safety rules for {selectedMode}</div>
              <ul style={{ marginTop: 8 }}>
                {selectedMode && (modeConfig[selectedMode].safety.reportCategories || []).map((c: string) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
            <div style={{ marginTop: 12 }}>
              <button onClick={acknowledgeSafety} style={{ padding: '8px 16px' }}>I Acknowledge</button>
            </div>
          </div>
        )}

        {currentStep === 'education' && (
          <div>
            <h3>5. Education orientation</h3>
            <div style={{ marginTop: 8 }}>
              <EducationCenter mode={selectedMode ?? 'vibe'} />
            </div>
            <div style={{ marginTop: 12 }}>
              <button onClick={acknowledgeEducation} style={{ padding: '8px 16px' }}>I understand</button>
            </div>
          </div>
        )}

        {currentStep === 'complete' && (
          <div>
            <h3>You're ready!</h3>
            <div style={{ marginTop: 8 }}>Click finish to complete onboarding and go to your mode home.</div>
            <div style={{ marginTop: 12 }}>
              <button onClick={finish} style={{ padding: '8px 16px' }}>Finish</button>
            </div>
          </div>
        )}

        <div style={{ marginTop: 24 }}>
          {stepIndex > 0 && <button onClick={back} style={{ marginRight: 8 }}>Back</button>}
        </div>
      </div>
    </ScreenContainer>
  );
}

