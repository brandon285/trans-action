import { motion } from 'framer-motion';
import { modeColors, zIndex } from '@/theme/tokens';

const constellationNodes = [
  { x: 50, y: 30, delay: 0 },
  { x: 30, y: 50, delay: 0.1 },
  { x: 70, y: 50, delay: 0.1 },
  { x: 50, y: 70, delay: 0.2 },
  { x: 20, y: 35, delay: 0.15 },
  { x: 80, y: 35, delay: 0.15 },
  { x: 40, y: 75, delay: 0.25 },
  { x: 60, y: 75, delay: 0.25 },
];

function SparklesIcon({ size = 24, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M12 2.5l1.9 3.9 4.3.6-3.1 3 0.7 4.3L12 13.9 7.2 14.3l0.7-4.3L4.8 6.9l4.3-.6L12 2.5z" fill={color} opacity="0.92" />
    </svg>
  );
}

export default function VibeSplash({ onComplete }: { onComplete?: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, background: `radial-gradient(circle at center, ${modeColors.vibe.background}, #000)`, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', zIndex: zIndex.overlay }}
    >
      {/* Stars */}
      <div aria-hidden style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
        {Array.from({ length: 80 }).map((_, i) => (
          <motion.div key={i} style={{ position: 'absolute', left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`, width: 1 + Math.random() * 2, height: 1 + Math.random() * 2, borderRadius: 9999, background: 'rgba(255,204,0,0.95)' }} animate={{ opacity: [0, 0.2 + Math.random() * 0.6, 0.2 + Math.random() * 0.6], scale: [1, 1.2, 1] }} transition={{ duration: 3 + Math.random() * 4, repeat: Infinity, delay: Math.random() * 2 }} />
        ))}
      </div>

      {/* Nebula */}
      <motion.div aria-hidden style={{ position: 'absolute', left: '50%', top: '50%', width: 800, height: 800, marginLeft: -400, marginTop: -400, borderRadius: 9999, background: 'radial-gradient(circle, rgba(255,204,0,0.12), transparent 70%)', filter: 'blur(150px)' }} animate={{ scale: [1, 1.08, 1], opacity: [0.3, 0.5, 0.3] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }} />

      <div style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: 960, padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ position: 'relative', width: '100%', height: 420 }}>
          {/* Central node */}
          <motion.div initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.8 }} style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)' }}>
            <div style={{ position: 'relative', width: 80, height: 80, borderRadius: 9999, background: `radial-gradient(circle, ${modeColors.vibe.primary}, ${modeColors.vibe.secondary})`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 30px rgba(255,200,120,0.35)' }}>
              <SparklesIcon size={28} color='#fff' />
            </div>
          </motion.div>

          {/* SVG lines */}
          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <defs>
              <linearGradient id="vibeLineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={"#" + modeColors.vibe.primary.replace('#','')} stopOpacity={0.6} />
                <stop offset="100%" stopColor={"#" + modeColors.vibe.secondary.replace('#','')} stopOpacity={0.8} />
              </linearGradient>
            </defs>
            {constellationNodes.map((n, i) => (
              <motion.line key={i} x1="50%" y1="50%" x2={`${n.x}%`} y2={`${n.y}%`} stroke="url(#vibeLineGradient)" strokeWidth={2} initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 0.6 }} transition={{ duration: 0.8, delay: 0.5 + n.delay, ease: 'easeOut' }} />
            ))}
          </svg>

          {/* Nodes */}
          {constellationNodes.map((n, i) => (
            <motion.div key={i} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5, delay: 0.5 + n.delay, type: 'spring' }} style={{ position: 'absolute', left: `${n.x}%`, top: `${n.y}%`, transform: 'translate(-50%,-50%)' }}>
              <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 3 + i * 0.2, repeat: Infinity, ease: 'easeInOut' }}>
                <div style={{ position: 'relative', width: 64, height: 64, borderRadius: 9999, background: 'radial-gradient(circle, rgba(255,204,0,0.31), rgba(255,204,0,0.12))', boxShadow: '0 0 28px rgba(255,204,0,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <SparklesIcon size={20} color={modeColors.vibe.primary} />
                </div>
              </motion.div>
            </motion.div>
          ))}
        </div>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.5, duration: 0.8 }} style={{ textAlign: 'center', marginTop: 16, marginBottom: 12 }}>
          <div style={{ fontSize: 36, letterSpacing: '0.3em', color: modeColors.vibe.primary, marginBottom: 6 }}>VIBE</div>
          <div style={{ color: 'rgba(255,230,140,0.9)' }}>Your constellation of connections</div>
        </motion.div>

        <motion.button initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 2.3, duration: 0.45 }} onClick={onComplete} style={{ padding: '10px 28px', borderRadius: 12, background: `linear-gradient(135deg, ${modeColors.vibe.primary} 0%, ${modeColors.vibe.secondary} 100%)`, color: modeColors.vibe.onPrimary, boxShadow: `0 10px 40px ${modeColors.vibe.primary}33` }}>Explore</motion.button>
      </div>

      {/* Rays */}
      <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.2 }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <motion.div key={i} style={{ position: 'absolute', left: '50%', top: '50%', width: '100%', height: 1, transform: `rotate(${i * 60}deg)`, background: `linear-gradient(90deg, transparent, ${modeColors.vibe.primary}, transparent)`, filter: 'blur(2px)' }} animate={{ opacity: [0.1, 0.3, 0.1], transform: `rotate(${i * 60}deg) scaleX(1)` }} transition={{ duration: 4, repeat: Infinity, delay: i * 0.5, ease: 'easeInOut' }} />
        ))}
      </div>
    </motion.div>
  );
}
