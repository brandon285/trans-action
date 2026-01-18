import type { ModeKey } from '@/config/modeConfig'
import { modeColors, fontSize, spacing } from '@/theme/tokens'

export default function OnboardingHero({ mode }: { mode: ModeKey | null }) {
  const info = mode
    ? {
        title: mode.toUpperCase(),
        emoji: mode === 'cuffing' ? '🔮' : mode === 'thirst' ? '✨' : '🌌',
        color: modeColors[mode].primary,
        background: mode === 'cuffing' ? `radial-gradient(circle at 30% 30%, ${modeColors.cuffing.bg?.mid ?? '#7f1d1d'}, #000)` : `linear-gradient(135deg, ${modeColors[mode].primary}, ${modeColors[mode].accent})`,
      }
    : {
        title: 'WELCOME',
        emoji: '👋',
        color: '#ffffff',
        background: 'linear-gradient(135deg,#111,#333)',
      }

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xl }}>
      <div
        style={{
          width: '100%',
          maxWidth: 720,
          padding: spacing.lg,
          borderRadius: 12,
          color: 'white',
          background: info.background,
          display: 'flex',
          alignItems: 'center',
          gap: spacing.md,
        }}
      >
        <div style={{ fontSize: 42 }}>{info.emoji}</div>
        <div style={{ textAlign: 'left' }}>
          <div style={{ fontSize: fontSize.xl, fontWeight: 700, letterSpacing: 1, color: info.color }}>{info.title}</div>
          <div style={{ marginTop: 6, color: 'rgba(255,255,255,0.85)' }}>A short orientation for the selected mode.</div>
        </div>
      </div>
    </div>
  )
}
