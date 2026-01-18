import { useState } from "react";
import type { Mode } from "../modes/modeStore";
import { useFeatureStore } from "../feature/featureStore";

// Helper to interpret a feature flag state into a boolean
function featureEnabled(state: unknown): boolean {
  if (typeof state === "boolean") return state as boolean;
  if (typeof state === "string") return ["on", "limited", "guided"].includes(state);
  return false;
}

// Shared onboarding step props
export interface OnboardingStepProps {
  onAcknowledge?: () => void;
}

// Small presentational wrapper for steps with an icon
function StepWrapper({ icon, title, children }: { icon: React.ReactNode; title?: string; children?: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
      <div style={{ fontSize: 28 }}>{icon}</div>
      <div style={{ textAlign: 'left' }}>
        {title && <div style={{ fontWeight: 700, marginBottom: 6 }}>{title}</div>}
        <div>{children}</div>
      </div>
    </div>
  );
}

// Step components (now with lightweight visuals)
export function IntentStep() {
  return (
    <StepWrapper icon={<span>🎯</span>} title="Intent">
      You are moving to a new mode. Please confirm your intent.
    </StepWrapper>
  );
}
export function PacingStep() {
  return (
    <StepWrapper icon={<span>⏱️</span>} title="Pacing">
      Expect a different pace in this mode.
    </StepWrapper>
  );
}
export function SafetyStep() {
  return (
    <StepWrapper icon={<span>🛡️</span>} title="Safety">
      Please review safety expectations for this mode.
    </StepWrapper>
  );
}
export function ReflectionStep() {
  return (
    <StepWrapper icon={<span>💭</span>} title="Reflection">
      Reflection prompt
    </StepWrapper>
  );
}
export function BoundariesStep() {
  return (
    <StepWrapper icon={<span>🚧</span>} title="Boundaries">
      Boundaries step
    </StepWrapper>
  );
}
export function SpeedStep() {
  return (
    <StepWrapper icon={<span>⚡</span>} title="Speed">
      Speed step
    </StepWrapper>
  );
}
export function SafetyDefaultsStep() {
  return (
    <StepWrapper icon={<span>🔒</span>} title="Safety Defaults">
      Safety defaults step
    </StepWrapper>
  );
}
export function ParticipationStyleStep() {
  return (
    <StepWrapper icon={<span>🤝</span>} title="Participation">
      Participation style step
    </StepWrapper>
  );
}
export function CommunityNormsStep() {
  return (
    <StepWrapper icon={<span>🌐</span>} title="Community Norms">
      Community norms step
    </StepWrapper>
  );
}

// New: Safety acknowledgement step for Thirst
export function SafetyAcknowledgementStep({ onAcknowledge }: OnboardingStepProps) {
  const [checked, setChecked] = useState(false);
  return (
    <div>
      <div><strong>Safety Required</strong></div>
      <div>For Thirst mode, check-in timers and first-meet safety overlays are enabled by default.</div>
      <label style={{ display: 'block', margin: '16px 0' }}>
        <input type="checkbox" checked={checked} onChange={e => setChecked(e.target.checked)} />
        I acknowledge and accept these safety requirements.
      </label>
      <button onClick={onAcknowledge} disabled={!checked}>Continue</button>
    </div>
  );
}

// Profile creation step: renders the profile creation form if a display name is missing.
import { ProfileCreateForm } from "../profile";
export function ProfileCreationStep({ onAcknowledge }: OnboardingStepProps) {
  // The step will render the form; when created, call onAcknowledge to allow the flow to continue.
  return (
    <div>
      <h3>Create your profile</h3>
      <ProfileCreateForm onCreated={onAcknowledge} />
    </div>
  );
}



// Step registry by mode with feature gating

// Step registry: statically typed for each mode
export const ONBOARDING_STEP_REGISTRY: Record<Mode, Array<React.ComponentType<OnboardingStepProps>>> = {
  cuffing: [IntentStep, SafetyStep, PacingStep],
  thirst: [BoundariesStep, SpeedStep, SafetyDefaultsStep],
  vibe: [ParticipationStyleStep, CommunityNormsStep],
};

// Special case for lightweight re-onboarding from Vibe
export function getStepsForMode(mode: Mode, source?: string): Array<React.ComponentType<OnboardingStepProps>> {
  if ((mode === "cuffing" || mode === "thirst") && source === "vibe") {
    if (mode === "thirst") {
      return [IntentStep, SafetyAcknowledgementStep, PacingStep];
    }
    return [IntentStep, SafetyStep, PacingStep];
  }
  // For other cases, use the statically typed registry
  // For other modes, gate pacing and reflection
  if (mode === "cuffing") {
    const features = useFeatureStore.getState().features;
    const paceEnabled = featureEnabled(features.pace);
    const steps: Array<React.ComponentType<OnboardingStepProps>> = [IntentStep];
    if (paceEnabled) steps.push(PacingStep);
    if (paceEnabled) steps.push(ReflectionStep);
    return steps;
  }
  return ONBOARDING_STEP_REGISTRY[mode];
}
