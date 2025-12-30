// UI Design Tokens for Trans-Action
// Centralized, mode-aware, and neutral tokens for all UI components

// Color tokens per mode
export const modeColors = {
  cuffing: {
    primary: '#FF4F70', // romantic pink-red
    secondary: '#FFB6B9', // soft blush
    accent: '#FFD6E0', // light accent
    background: '#FFF0F5', // very light pink
    surface: '#FFFFFF',
    onPrimary: '#FFFFFF',
    onSecondary: '#7A1F3D',
    onAccent: '#7A1F3D',
    onBackground: '#7A1F3D',
    onSurface: '#7A1F3D',
  },
  thirst: {
    primary: '#1A1A1A', // bold black
    secondary: '#FF005C', // neon magenta
    accent: '#00FFD0', // electric teal
    background: '#18181B', // dark neutral
    surface: '#23232A',
    onPrimary: '#FFFFFF',
    onSecondary: '#FFFFFF',
    onAccent: '#18181B',
    onBackground: '#FFFFFF',
    onSurface: '#FFFFFF',
  },
  vibe: {
    primary: '#3A86FF', // calm blue
    secondary: '#8338EC', // community purple
    accent: '#FFBE0B', // friendly yellow
    background: '#F5F7FB', // light blue-gray
    surface: '#FFFFFF',
    onPrimary: '#FFFFFF',
    onSecondary: '#FFFFFF',
    onAccent: '#3A2A4D',
    onBackground: '#22223B',
    onSurface: '#22223B',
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
