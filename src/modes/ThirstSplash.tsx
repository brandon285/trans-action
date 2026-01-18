import { motion } from 'framer-motion';
import { useEffect } from 'react';
import { modeColors, zIndex } from '@/theme/tokens';

export default function ThirstSplash({ onComplete }: { onComplete?: () => void }) {
  useEffect(() => {
    // Diagnostic mount log for Thirst splash
    // eslint-disable-next-line no-console
    console.log('[ThirstSplash] mounted');
    return () => {
      // eslint-disable-next-line no-console
      console.log('[ThirstSplash] unmounted');
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        background: modeColors.thirst.background,
        zIndex: zIndex.overlay,
      }}
    >
      {/* DEV banner */}
      <div style={{ position: 'absolute', left: 12, top: 12, padding: '6px 10px', borderRadius: 8, background: modeColors.thirst.accent, color: modeColors.thirst.onBackground, fontSize: 12, fontWeight: 700, zIndex: zIndex.toast }}>
        DEV PREVIEW
      </div>
      {/* Neon glows */}
      <motion.div
        aria-hidden
        style={{ position: 'absolute', left: '25%', top: '20%', width: 420, height: 420, borderRadius: 9999, background: `radial-gradient(circle, ${modeColors.thirst.glowPrimary}, transparent 55%)`, filter: 'blur(80px)' }}
        animate={{ opacity: [0.2, 0.7, 0.2], scale: [1, 1.08, 1] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.div
        aria-hidden
        style={{ position: 'absolute', right: '20%', top: '30%', width: 300, height: 300, borderRadius: 9999, background: `radial-gradient(circle, ${modeColors.thirst.glowPrimaryLight}, transparent 60%)`, filter: 'blur(140px)' }}
        animate={{ opacity: [0.3, 0.8, 0.3], scale: [1, 0.98, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-evenly', minHeight: '78vh', padding: '36px 0' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4, ease: 'easeOut' }}
            style={{
              fontSize: 72,
              letterSpacing: '0.3em',
              textTransform: 'uppercase',
              color: modeColors.thirst.primary,
              // primary cyan glow with magenta accent bloom
              textShadow: `0 0 36px ${modeColors.thirst.glowPrimary}, 0 0 90px ${modeColors.thirst.accentGlow}`,
              fontWeight: 800
            }}
          >
            THIRST
          </motion.h1>

          <div style={{ height: 6, width: 420, borderRadius: 6, marginTop: 4, transform: 'translateY(-8px)', background: `linear-gradient(90deg, transparent, ${modeColors.thirst.accent}, ${modeColors.thirst.primary}, ${modeColors.thirst.accent}, transparent)`, boxShadow: `0 8px 30px ${modeColors.thirst.secondary}55, inset 0 -6px 12px rgba(0,0,0,0.35)` }} />
        </div>

        {/* CENTER: Bass pulse */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
          <div aria-hidden style={{ position: 'absolute', width: 240, height: 60, borderRadius: 9999, background: `radial-gradient(circle, ${modeColors.thirst.accent}30, transparent 50%)`, filter: 'blur(30px)', opacity: 0.85 }} />

          <motion.div style={{ display: 'flex', gap: 12, zIndex: 10 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}>
            {Array.from({ length: 5 }).map((_, i) => {
              // heights increase from left -> right (smallest to largest)
              const minH = 24;
              const maxH = 96;
              const h = minH + Math.round((i / (5 - 1)) * (maxH - minH));
              const color = i % 2 === 0 ? modeColors.thirst.accent : modeColors.thirst.primary;
              return (
                <motion.div
                  key={i}
                  style={{ width: 12, height: h, borderRadius: 6, background: color, boxShadow: `0 10px 30px ${color}66`, transformOrigin: 'bottom center' }}
                  animate={{ scaleY: [1, 1.5, 1, 0.85, 1], opacity: [0.6, 1, 0.6, 0.4, 0.75] }}
                  transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.06, ease: 'easeInOut' }}
                />
              );
            })}
          </motion.div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8 }} style={{ color: 'rgba(255,255,255,0.7)', margin: 0 }}>
            Eye contact before words
          </motion.p>

          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2.2 }}
            onClick={onComplete}
            style={{ padding: '12px 28px', borderRadius: 14, border: 'none', background: `linear-gradient(135deg, ${modeColors.thirst.primary} 0%, ${modeColors.thirst.accent} 100%)`, color: '#000', fontWeight: 900, boxShadow: `0 20px 60px ${modeColors.thirst.glowPrimary}33, 0 8px 26px ${modeColors.thirst.accent}44` }}
          >
            ENTER
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
