import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Heart, Flame, Sparkles } from 'lucide-react';
import { modeColors } from '@/theme/tokens';

export function ModeSelectPage() {
  const navigate = useNavigate();

  function onModeSelect(mode: 'cuffing' | 'thirst' | 'vibe') {
    // In DEV prefer the splash preview; in production go to the mode root
    if (import.meta.env.DEV) navigate(`/${mode}-splash`);
    else navigate(`/${mode}`);
  }

  return (
    <div className="w-full h-screen flex flex-col items-center justify-center p-8" style={{ background: 'var(--bg-primary)' }}>
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-4xl w-full">
        <motion.h1 className="text-5xl mb-4 font-bold" style={{ color: 'var(--text-primary)' }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>Choose Your Mode</motion.h1>
        <motion.p className="text-xl mb-12" style={{ color: 'rgba(255,255,255,0.65)' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>Each mode offers a unique way to connect</motion.p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <ModeCard icon={Heart} label="Cuffing" description="Ceremonial dating with limited daily reveals" color={modeColors.cuffing.primary} gradient="linear-gradient(135deg, rgba(220, 38, 38, 0.06) 0%, rgba(234, 88, 12, 0.06) 100%)" delay={0.3} onClick={() => onModeSelect('cuffing')} />

          <ModeCard icon={Flame} label="Thirst" description="Signal-first hookups in a cyberpunk club" color={modeColors.thirst.primary ?? '#00d4ff'} gradient="linear-gradient(135deg, rgba(0, 212, 255, 0.06) 0%, rgba(255, 0, 255, 0.06) 100%)" delay={0.4} onClick={() => onModeSelect('thirst')} />

          <ModeCard icon={Sparkles} label="Vibe" description="Connect through shared interests" color={modeColors.vibe.primary} gradient="linear-gradient(135deg, rgba(255, 204, 0, 0.06) 0%, rgba(255, 170, 0, 0.06) 100%)" delay={0.5} onClick={() => onModeSelect('vibe')} />
        </div>

        <motion.p className="text-sm mt-8" style={{ color: 'rgba(255,255,255,0.65)' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>You can switch between modes anytime from the menu</motion.p>
      </motion.div>
    </div>
  );
}

interface ModeCardProps {
  icon: any;
  label: string;
  description: string;
  color: string;
  gradient: string;
  delay: number;
  onClick: () => void;
}

function ModeCard({ icon: Icon, label, description, color, gradient, delay, onClick }: ModeCardProps) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      whileHover={{ scale: 1.03, transition: { duration: 0.12 } }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="relative p-8 rounded-2xl text-left overflow-hidden group"
      style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', minHeight: 220, borderRadius: 12 }}
    >
      <motion.div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ background: gradient }} />

      <div className="relative z-10 h-full flex flex-col">
        <div className="flex items-start gap-4">
          <div style={{ width: 56, height: 56, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `${color}22`, color }}>
            <Icon className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-2xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>{label}</h3>
            <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.65)' }}>{description}</p>
          </div>
        </div>

        <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: 8, color }}>
          <span style={{ fontWeight: 700 }}>{'Enter Mode'}</span>
          <motion.span animate={{ x: [0, 6, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
            →
          </motion.span>
        </div>
      </div>

      <motion.div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" style={{ boxShadow: `0 10px 40px ${color}55, inset 0 0 30px ${color}22` }} />
    </motion.button>
  );
}