// UI Design Tokens for Trans-Action
// Centralized, mode-aware, and neutral tokens for all UI components

// Color tokens per mode
export const modeColors = {
  cuffing: {
    primary: '#FF4F70', // romantic pink-red
    secondary: '#FFB6B9', // soft blush
    accent: '#FFD6E0', // light accent
    gold: '#f59e0b', // gold accent
    bg: {
      mid: 'rgba(159, 18, 57, 0.4)',
    },
    background: '#FFF0F5', // very light pink
    surface: '#FFFFFF',
    onPrimary: '#FFFFFF',
    onSecondary: '#7A1F3D',
    onAccent: '#7A1F3D',
    onBackground: '#7A1F3D',
    onSurface: '#7A1F3D',
  },
  thirst: {
    // Cyberpunk club palette
    primary: '#00d4ff', // Electric Cyan
    secondary: '#0088ff', // Deep Cyan
    accent: '#ff00ff', // Magenta
    accentAlt: '#ff0088', // Hot Pink (alt accent)
    tertiary: '#00ffaa', // Mint Cyan
    tertiaryAlt: '#00aa88', // Deep Mint
    // Background / surfaces
    background: '#0a0a0a', // near-black club
    surface: '#222222',
    unavailable: '#444444',
    unavailableDark: '#222222',
    // RGBA glow helpers
    glowPrimary: 'rgba(0,212,255,0.8)',
    glowPrimaryLight: 'rgba(0,212,255,0.6)',
    glowPrimaryDark: 'rgba(0,212,255,0.4)',
    accentGlow: 'rgba(255,0,255,0.8)',
    accentLight: 'rgba(255,0,255,0.6)',
    accentDark: 'rgba(255,0,255,0.4)',
    onPrimary: '#000000',
    onSecondary: '#000000',
    onAccent: '#000000',
    onBackground: '#ffffff',
    onSurface: '#ffffff',
  },
  vibe: {
    // Adjusted to bright yellow / gold spectrum (per Figma reference)
    primary: '#FFCC00', // bright yellow (was blue)
    secondary: '#FFAA00', // golden orange
    accent: '#FFD700', // pure gold
    background: '#0F0E08', // very dark warm background for contrast
    surface: '#1A1A1A', // dark surface used by cards
    onPrimary: '#000000',
    onSecondary: '#000000',
    onAccent: '#1A1A1A',
    onBackground: '#FFFBEA',
    onSurface: '#FFFFFF',
  },
} as const;

// Neutral grayscale palette
export const gray = {
  0:  '#FFFFFF',
  50: '#F8F9FA',
  100: '#F1F3F6',
  200: '#E2E6EA',
  300: '#C8CCD1',
  400: '#A0A4AA',
  500: '#6C7077',
  600: '#484B51',
  700: '#2E3136',
  800: '#18181B',
  900: '#0B0B0D',
  1000: '#000000',
} as const;

// Typography scale
export const fontSize = {
  xs: '0.75rem',   // 12px
  sm: '0.875rem',  // 14px
  md: '1rem',      // 16px
  lg: '1.25rem',   // 20px
  xl: '1.5rem',    // 24px
} as const;

// Spacing scale
export const spacing = {
  xs: '0.25rem',   // 4px
  sm: '0.5rem',    // 8px
  md: '1rem',      // 16px
  lg: '1.5rem',    // 24px
  xl: '2rem',      // 32px
  xxl: '3rem',     // 48px
} as const;

// Border radius scale
export const radius = {
  sm: '4px',
  md: '8px',
  lg: '16px',
  pill: '999px',
  circle: '50%',
} as const;

// Z-index layers
export const zIndex = {
  base: 0,
  dropdown: 10,
  overlay: 20,
  modal: 30,
  toast: 40,
  tooltip: 50,
} as const;
