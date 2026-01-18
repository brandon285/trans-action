// DEV-only mock profiles used when real profile data is unavailable.
// These are intentionally lightweight and clearly labelled as mocks.

export type ThirstProfile = {
  id: string;
  display_name: string;
  vibe: string;
  presence_color: 'cyan' | 'magenta' | 'violet';
  energy: 'low' | 'medium' | 'high';
};

export const mockThirstProfiles: ThirstProfile[] = [
  { id: 'th-1', display_name: 'Neon Ghost', vibe: 'soft beats', presence_color: 'magenta', energy: 'high' },
  { id: 'th-2', display_name: 'Pulse', vibe: 'bassline', presence_color: 'cyan', energy: 'high' },
  { id: 'th-3', display_name: 'AfterHours', vibe: 'slow jam', presence_color: 'violet', energy: 'medium' },
  { id: 'th-4', display_name: 'Static', vibe: 'glitch', presence_color: 'magenta', energy: 'low' },
  { id: 'th-5', display_name: 'Blink', vibe: 'strobe', presence_color: 'cyan', energy: 'medium' },
];

export type CuffingProfile = {
  id: string;
  name: string;
  pronouns: string;
  cuffing_prompt: string;
  cuffing_response: string;
};

export const mockCuffingProfiles: CuffingProfile[] = [
  { id: 'cu-1', name: 'Alex', pronouns: 'they/them', cuffing_prompt: 'Something I’m intentionally working on right now…', cuffing_response: 'Learning how to slow down and be more present with people.' },
  { id: 'cu-2', name: 'Jordan', pronouns: 'he/him', cuffing_prompt: 'What brings me joy…', cuffing_response: 'Spending quiet time with friends.' },
  { id: 'cu-3', name: 'Riley', pronouns: 'she/her', cuffing_prompt: 'A value I’m exploring…', cuffing_response: 'Consistency and empathy.' },
  { id: 'cu-4', name: 'Morgan', pronouns: 'they/them', cuffing_prompt: 'A relationship goal…', cuffing_response: 'Learning how to listen deeply.' },
  { id: 'cu-5', name: 'Sam', pronouns: 'she/her', cuffing_prompt: 'Small habit I love…', cuffing_response: 'Cooking on Sundays.' },
];
