import { useModeStore } from '../modes/modeStore';
import { modeColors, gray, fontSize, spacing, radius, zIndex } from './tokens';
// ...existing code...

export function useTheme() {
  // Read mode from Zustand
  const mode = useModeStore((s) => s.mode);

  // Fallback to 'cuffing' if mode is undefined, but expose a neutral fallback
  let colors;
  if (mode && modeColors[mode]) {
    colors = modeColors[mode];
  } else {
    // fallback: neutral, use 'cuffing' as default, but could be improved
    colors = {
      ...modeColors.cuffing,
      primary: gray[700],
      secondary: gray[500],
      accent: gray[300],
      background: gray[50],
      surface: gray[0],
      onPrimary: gray[0],
      onSecondary: gray[900],
      onAccent: gray[900],
      onBackground: gray[900],
      onSurface: gray[900],
    };
  }

  return {
    mode,
    colors,
    gray,
    fontSize,
    spacing,
    radius,
    zIndex,
  };
}
// Mode names refactored: Cuffing / Thirst / Vibe
