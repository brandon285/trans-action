import { useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { modeColors, zIndex } from '@/theme/tokens'

function SparklesIcon({ size = 24, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M12 2.5l1.9 3.9 4.3.6-3.1 3 0.7 4.3L12 13.9 7.2 14.3l0.7-4.3L4.8 6.9l4.3-.6L12 2.5z" fill={color} opacity="0.92" />
    </svg>
  );
}

export default function CuffingSplash({ onComplete }: { onComplete?: () => void }) {
  // Safety fallback in case animation events don't fire
  useEffect(() => {
    const t = setTimeout(() => onComplete?.(), 8000); // allow full animation to play
    return () => clearTimeout(t);
  }, [onComplete]);

  // Deterministic embers for animation
  const embers = useMemo(() => {
    return Array.from({ length: 18 }).map((_, i) => ({
      id: i,
      left: Math.round(Math.random() * 100),
      size: 2 + Math.random() * 4,
      delay: Math.random() * 3,
      duration: 6 + Math.random() * 6,
      drift: (Math.random() - 0.5) * 120,
    }));
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: 'fixed',
        inset: 0,
        background: `radial-gradient(circle at center, ${modeColors.cuffing.bg.mid}, #000000)`,
        // fallback overlay tint for depth
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        zIndex: zIndex.overlay,
      }}
    >
      {/* Mystical fog */}
      <motion.div
        aria-hidden
        style={{ position: 'absolute', width: 520, height: 520, borderRadius: 9999, left: '20%', top: '10%' }}
        animate={{ x: [0, 30, 0], y: [0, -20, 0], scale: [1, 1.12, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div style={{ width: '100%', height: '100%', borderRadius: 9999, background: 'radial-gradient(circle, rgba(255,170,0,0.18) 0%, transparent 70%)', filter: 'blur(48px)' }} />
      </motion.div>

      {/* Floating embers */}
      <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        {embers.map((e) => (
          <motion.div
            key={e.id}
            style={{
              position: 'absolute',
              left: `${e.left}%`,
              bottom: '-12%',
              width: e.size,
              height: e.size,
              borderRadius: 9999,
              background: 'radial-gradient(circle, rgba(255,170,0,1), transparent)',
              filter: 'blur(1px)'
            }}
            animate={{ y: [`0%`, `-110vh`], x: [0, e.drift] , opacity: [0, 0.9, 0.9, 0] }}
            transition={{ duration: e.duration, repeat: Infinity, delay: e.delay, ease: 'easeOut' }}
          />
        ))}

        {/* Subtle grain overlay to add texture */}
        <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.05, mixBlendMode: 'overlay', backgroundImage: "url('data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'200\' height=\'200\'><filter id=\'n\'><feTurbulence baseFrequency=\'0.8\' numOctaves=\'2\' stitchTiles=\'stitch\'/><feColorMatrix type=\'saturate\' values=\'0\'/></filter><rect width=\'100%\' height=\'100%\' filter=\'url(%23n)\' opacity=\'0.12\' /></svg>')" }} />
      </div>

      <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        {/* Crystal ball */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9 }} style={{ marginBottom: 32, position: 'relative' }}>
          <motion.div
            aria-hidden
            style={{ position: 'absolute', left: '50%', top: '30%', width: 136, height: 136, marginLeft: -68, marginTop: -68, borderRadius: 9999 }}
            animate={{ scale: [1, 1.28, 1], opacity: [0.45, 0.9, 0.45] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div style={{ width: '100%', height: '100%', borderRadius: 9999, background: 'radial-gradient(circle, rgba(255,170,0,0.6) 0%, transparent 70%)', filter: 'blur(20px)' }} />
          </motion.div>

          <motion.div
            initial={{ scale: 0.98 }}
            animate={{ scale: [0.98, 1.02, 0.98] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              width: 96,
              height: 96,
              borderRadius: 9999,
              border: `4px solid rgba(245,158,11,0.45)`,
              background: 'linear-gradient(135deg, rgba(245,158,11,0.18), rgba(220,38,38,0.18))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 80px rgba(255,170,0,0.48), 0 0 40px rgba(255,120,30,0.18), inset 0 0 30px rgba(255,170,0,0.18)',
              backdropFilter: 'blur(6px)',
              // lift the crystal upward for better balance above the cards
              transform: 'translateY(-26px)',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}>
              <SparklesIcon size={36} color={modeColors.cuffing.gold} />
              {/* micro-grain inside crystal */}
              <div aria-hidden style={{ position: 'absolute', inset: 0, opacity: 0.06, backgroundImage: "url('data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'100\' height=\'100\'><filter id=\'g\'><feTurbulence baseFrequency=\'0.9\' numOctaves=\'1\' stitchTiles=\'stitch\'/></filter><rect width=\'100%\' height=\'100%\' filter=\'url(%23g)\' opacity=\'0.12\' /></svg>')", mixBlendMode: 'overlay' }} />
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Spinning cards */}
        <div style={{ position: 'relative', width: 320, height: 160, marginBottom: 18 }}>
          {[0, 1, 2, 3].map((i) => {
            const angle = (i / 4) * Math.PI * 2;
            const tx = Math.cos(angle) * 120;
            const ty = Math.sin(angle) * 70;
            return (
              <motion.div
                key={i}
                initial={{ rotate: i * 90, x: 0, y: 0, opacity: 0 }}
                animate={{ rotate: [i * 90, i * 90 + 360, i * 90 + 720], x: [0, tx, tx], y: [0, ty, ty], opacity: [0, 1, 1] }}
                transition={{ duration: 2.2, delay: 0.5 + i * 0.08, ease: 'easeOut' }}
                style={{ position: 'absolute', left: '50%', top: '50%', width: 64, height: 96, marginLeft: -32, marginTop: -48 }}
              >
                <div style={{ width: '100%', height: '100%', borderRadius: 10, border: '2px solid rgba(245,158,11,0.7)', background: 'linear-gradient(135deg, rgba(139,0,0,0.9), rgba(245,158,11,0.12))', boxShadow: '0 14px 44px rgba(0,0,0,0.5), 0 0 36px rgba(255,140,40,0.14)' }}>
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <SparklesIcon size={20} color={modeColors.cuffing.gold} />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Title */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4, duration: 0.7 }} style={{ textAlign: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 32, letterSpacing: '0.3em', color: 'rgba(255,210,170,0.94)', marginBottom: 8 }}>
            <SparklesIcon size={20} color={modeColors.cuffing.gold} />
            <div style={{ fontWeight: 800 }}>CUFFING</div>
            <SparklesIcon size={20} color={modeColors.cuffing.gold} />
          </div>
          <div style={{ color: 'rgba(255,200,130,0.75)', fontSize: 13, letterSpacing: '0.08em' }}>The cards reveal your fate…</div>
        </motion.div>

        {/* Enter button */}
        <motion.button
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 2.2, duration: 0.45 }}
          onClick={onComplete}
          style={{
            marginTop: 20,
            padding: '10px 26px',
            borderRadius: 12,
            border: `2px solid rgba(245,158,11,0.5)`,
            background: 'linear-gradient(135deg, rgba(245,158,11,0.18), rgba(220,38,38,0.12))',
            color: 'rgba(255,240,210,0.95)',
            fontWeight: 700,
            boxShadow: '0 0 30px rgba(255,170,0,0.38)'
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
        >
          Enter
        </motion.button>
      </div>
    </motion.div>
  )
}

