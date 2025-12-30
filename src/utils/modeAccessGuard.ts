export type ModeKey = 'cuffing' | 'vibe' | 'thirst';

// Stubbed guard. Returns true for now; centralizes future access checks.
export function modeAccessGuard(_mode: ModeKey): boolean {
  return true;
}
