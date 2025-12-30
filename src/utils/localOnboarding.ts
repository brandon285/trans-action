export function setLocalOnboardingComplete(userId: string) {
  try {
    localStorage.setItem(`onboarding:complete:${userId}`, '1');
  } catch (e) {
    // noop
  }
}

export function getLocalOnboardingComplete(userId: string) {
  try {
    return localStorage.getItem(`onboarding:complete:${userId}`) === '1';
  } catch (e) {
    return false;
  }
}

export function clearLocalOnboardingComplete(userId: string) {
  try {
    localStorage.removeItem(`onboarding:complete:${userId}`);
  } catch (e) {
    // noop
  }
}
