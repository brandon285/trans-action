import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useMode } from './ModeContext';
import { modeColors } from '../theme/tokens';

function Heart({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M12 21s-7.5-4.9-9.2-7.1C0.6 11 2 6.6 6 5.3 8.2 4.5 10 6 12 8c2-2 3.8-3.5 6-2.7 4 1.3 5.4 5.7 3.2 8.6C19.4 16.1 12 21 12 21z" fill="#ff6b6b" opacity="0.95" />
    </svg>
  );
}
function Flame({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M12 2s-3 3.2-3 6c0 3.8 3 6 3 6s3-2.2 3-6c0-2.8-3-6-3-6z" fill="#ff8a00" opacity="0.95" />
    </svg>
  );
}
function Sparkles({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M12 2.5l1.9 3.9 4.3.6-3.1 3 .7 4.3L12 13.9 7.2 14.3l.7-4.3L4.8 6.9l4.3-.6L12 2.5z" fill="currentColor" opacity="0.92" />
    </svg>
  );
}

const modes = [
  { key: 'cuffing', label: 'Cuffing', Icon: Heart, color: modeColors.cuffing.primary, gradient: 'linear-gradient(135deg, rgba(220, 38, 38, 0.06) 0%, rgba(234, 88, 12, 0.06) 100%)' },
  { key: 'thirst', label: 'Thirst', Icon: Flame, color: modeColors.thirst.primary, gradient: 'linear-gradient(135deg, rgba(0, 212, 255, 0.06) 0%, rgba(255, 0, 255, 0.06) 100%)' },
  { key: 'vibe', label: 'Vibe', Icon: Sparkles, color: modeColors.vibe.primary, gradient: 'linear-gradient(135deg, rgba(255, 204, 0, 0.06) 0%, rgba(255, 170, 0, 0.06) 100%)' },
];

export default function ModeSelectScreen() {
  const { setMode } = useMode();
  const navigate = useNavigate();

  function onModeSelect(mode: 'cuffing' | 'thirst' | 'vibe') {
    setMode(mode);
    try { localStorage.setItem('lastMode', mode); } catch (e) {}
    if (import.meta.env.DEV) {
      navigate(`/${mode}-splash`);
    } else {
      navigate(`/${mode}`);
    }
  }

  return (
    <div className="w-full h-screen flex flex-col items-center justify-center p-8" style={{ background: 'var(--bg-primary)' }}>
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-4xl w-full">
        <motion.h1 className="text-5xl mb-4 font-bold" style={{ color: 'var(--text-primary)' }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>Choose Your Mode</motion.h1>
        <motion.p className="text-xl mb-12" style={{ color: 'rgba(255,255,255,0.65)' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>Each mode offers a unique way to connect</motion.p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {modes.map((m, idx) => (
            <ModeCard
              key={m.key}
              icon={m.Icon}
              label={m.label}
              description={m.key === 'cuffing' ? 'Ceremonial dating with limited daily reveals' : m.key === 'thirst' ? 'Signal-first hookups in a cyberpunk club' : 'Connect through shared interests'}
              color={m.color}
              gradient={m.gradient}
              delay={0.3 + idx * 0.05}
              onClick={() => onModeSelect(m.key as 'cuffing' | 'thirst' | 'vibe')}
            />
          ))}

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
      whileHover={{ scale: 1.05, transition: { duration: 0.2 } }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="relative p-8 rounded-2xl text-left overflow-hidden group"
      style={{ background: 'rgba(255,255,255,0.02)', border: `2px solid rgba(255,255,255,0.04)` }}
    >
      <motion.div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ background: gradient }} />

      <div className="relative z-10">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6 transition-all duration-300" style={{ background: `${color}20`, color }}>
          <Icon className="w-8 h-8" />
        </div>

        <h3 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>{label}</h3>
        <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.65)' }}>{description}</p>

        <motion.div className="mt-6 flex items-center gap-2 font-medium" style={{ color }}>
          Enter Mode
          <motion.span animate={{ x: [0, 4, 0] }} transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}>→</motion.span>
        </motion.div>
      </div>

      <motion.div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" style={{ boxShadow: `0 0 40px ${color}40, inset 0 0 40px ${color}10` }} />
    </motion.button>
  );
}
