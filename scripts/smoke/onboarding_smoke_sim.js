// Lightweight smoke simulation for OnboardingFlow state machine (no DB access).
// Verifies step order, non-skippable steps, and final completion logic.

import assert from 'assert';

const STEPS = ['mode', 'consent', 'profile', 'safety', 'education', 'complete'];

function simulateOnboardingFlow() {
  const state = {
    stepIndex: 0,
    selectedMode: null,
    consentAccepted: false,
    profileName: '',
    safetyAck: false,
    educationAck: false,
    completed: false,
  };

  function canContinue() {
    const s = STEPS[state.stepIndex];
    if (s === 'mode') return !!state.selectedMode;
    if (s === 'consent') return state.consentAccepted === true;
    if (s === 'profile') return state.profileName && state.profileName.trim().length > 0;
    if (s === 'safety') return state.safetyAck === true;
    if (s === 'education') return state.educationAck === true;
    return false;
  }

  function next() {
    if (!canContinue()) throw new Error(`Cannot advance from step ${STEPS[state.stepIndex]}`);
    if (state.stepIndex < STEPS.length - 1) state.stepIndex += 1;
    if (STEPS[state.stepIndex] === 'complete') state.completed = true;
  }

  // 1) Start: cannot advance without mode
  try {
    next();
    throw new Error('Unexpected success advancing without mode');
  } catch (e) {
    assert(e.message.includes('Cannot advance'));
  }

  // Select a mode and advance
  state.selectedMode = 'cuffing';
  assert(canContinue());
  next();
  assert(state.stepIndex === 1);

  // Consent step: require acceptance
  try { next(); throw new Error('Advanced without consent'); } catch (e) { assert(e.message.includes('Cannot advance')); }
  state.consentAccepted = true; next(); assert(state.stepIndex === 2);

  // Profile step: require name
  try { next(); throw new Error('Advanced without profile'); } catch (e) { assert(e.message.includes('Cannot advance')); }
  state.profileName = 'Test User'; next(); assert(state.stepIndex === 3);

  // Safety step
  try { next(); throw new Error('Advanced without safety ack'); } catch (e) { assert(e.message.includes('Cannot advance')); }
  state.safetyAck = true; next(); assert(state.stepIndex === 4);

  // Education step
  try { next(); throw new Error('Advanced without education ack'); } catch (e) { assert(e.message.includes('Cannot advance')); }
  state.educationAck = true; next(); assert(state.stepIndex === 5);

  // Completed
  assert(state.completed === true);

  return state;
}

function simulateRoutingGate() {
  // Emulate ProtectedRoute checks
  function shouldRedirectToOnboarding(sessionPresent, modeSelected, onboardingComplete, currentPath) {
    const allowedPaths = ['/onboarding', '/mode-select', '/login', '/signup'];
    if (!sessionPresent) return currentPath !== '/login';
    if (!modeSelected && currentPath !== '/mode-select') return true;
    if (sessionPresent && onboardingComplete === false && !allowedPaths.some(p => currentPath.startsWith(p))) return true;
    if (sessionPresent && onboardingComplete === true && currentPath === '/onboarding') return true;
    return false;
  }

  // Tests
  assert(shouldRedirectToOnboarding(true, true, false, '/cuffing') === true);
  assert(shouldRedirectToOnboarding(true, true, false, '/onboarding') === false);
  assert(shouldRedirectToOnboarding(true, false, null, '/somewhere') === true);
  assert(shouldRedirectToOnboarding(false, null, null, '/app') === true);
  assert(shouldRedirectToOnboarding(true, 'cuffing', true, '/onboarding') === true);

  return true;
}

(function main() {
  console.log('Running onboarding smoke simulation...');
  const finalState = simulateOnboardingFlow();
  console.log('Flow simulation succeeded, final state:', finalState);
  const routingOk = simulateRoutingGate();
  console.log('Routing gate simulation succeeded:', routingOk);
  console.log('Smoke simulation PASSED');
})();
