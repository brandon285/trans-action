import React, { useState } from "react";
import type { Mode } from "../modes/modeStore";
import { useFeatureStore } from "../feature/featureStore";
import { useFeatureGate } from "../feature/useFeatureGate";

// Shared onboarding step props
export interface OnboardingStepProps {
  onAcknowledge?: () => void;
}

// Step components (logic only, no styling)
export function IntentStep() {
  return <div>Intent shift: You are moving to a new mode. Please confirm your intent.</div>;
}
export function PacingStep() {
  return <div>Pace: Expect a different pace in this mode.</div>;
}
export function SafetyStep() {
  return <div>Safety: Please review safety expectations for this mode.</div>;
}
export function ReflectionStep() {
  return <div>Reflection Prompt</div>;
}
export function BoundariesStep() {
  return <div>Boundaries Step</div>;
}
export function SpeedStep() {
  return <div>Speed Step</div>;
}
export function SafetyDefaultsStep() {
  return <div>Safety Defaults Step</div>;
}
export function ParticipationStyleStep() {
  return <div>Participation Style Step</div>;
}
export function CommunityNormsStep() {
  return <div>Community Norms Step</div>;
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
    const paceEnabled = useFeatureGate(features.pace);
    const steps: Array<React.ComponentType<OnboardingStepProps>> = [IntentStep];
    if (paceEnabled) steps.push(PacingStep);
    if (paceEnabled) steps.push(ReflectionStep);
    return steps;
  }
  return ONBOARDING_STEP_REGISTRY[mode];
}
