import { useNavigate } from 'react-router-dom';



import { useTheme } from "../theme/useTheme";
import { modeColors } from "../theme/tokens";
import { motion } from "framer-motion";
import ScreenContainer from "../ui/ScreenContainer";
import { useMode } from "./ModeContext";

const modes = [
  {
    key: "cuffing",
    label: "Cuffing",
    icon: "💖",
    colorSet: modeColors.cuffing,
  },
  {
    key: "thirst",
    label: "Thirst",
    icon: "🔥",
    colorSet: modeColors.thirst,
  },
  {
    key: "vibe",
    label: "Vibe",
    icon: "🌐",
    colorSet: modeColors.vibe,
  },
];

function ModeSelectScreen() {
  const { mode: selectedMode, setMode } = useMode();
  const { radius, spacing, fontSize } = useTheme();
  const navigate = useNavigate();

  function handleContinue() {
    if (!selectedMode) return;
    localStorage.setItem('selected_mode', selectedMode);
    if (selectedMode === 'cuffing') navigate('/cuffing');
    else if (selectedMode === 'thirst') navigate('/thirst');
    else if (selectedMode === 'vibe') navigate('/vibe');
  }

  function handleEducation() {
    if (!selectedMode) return;
    navigate('/education');
  }

  return (
    <ScreenContainer>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: spacing.lg,
          alignItems: "center",
        }}
      >
        {modes.map((m) => {
          const isSelected = selectedMode === m.key;
          const isThirst = m.key === "thirst";
          return isThirst ? (
            <div
              key={m.key}
              style={{
                minWidth: 200,
                minHeight: 72,
                fontSize: fontSize.lg,
                fontWeight: 700,
                borderRadius: radius.lg,
                border: `2px solid #444`,
                background: modeColors.thirst.surface,
                color: modeColors.thirst.onSurface,
                boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                opacity: 0.45,
                display: "flex",
                alignItems: "center",
                gap: spacing.md,
                padding: `${spacing.md} ${spacing.xl}`,
                letterSpacing: 0.5,
                position: 'relative',
                cursor: "not-allowed",
                userSelect: "none"
              }}
              aria-label={m.label}
            >
              <span style={{ fontSize: 32, marginRight: spacing.md }}>{m.icon}</span>
              <span>{m.label}</span>
              <span style={{ position: 'absolute', right: 16, top: '50%', transform: 'translateY(-50%)', fontWeight: 700, color: '#888', fontSize: 15, opacity: 0.7 }}>Locked</span>
            </div>
          ) : (
            <motion.button
              key={m.key}
              whileTap={{ scale: 0.97, opacity: 0.92 }}
              transition={{ duration: 0.12 }}
              onClick={() => setMode(m.key as "cuffing" | "thirst" | "vibe")}
              style={{
                minWidth: 200,
                minHeight: 72,
                fontSize: fontSize.lg,
                fontWeight: 700,
                borderRadius: radius.lg,
                border: isSelected ? `4px solid ${m.colorSet.primary}` : `2px solid ${m.colorSet.primary}`,
                background: m.colorSet.surface,
                color: m.colorSet.onSurface,
                boxShadow: isSelected ? "0 4px 16px rgba(0,0,0,0.12)" : "0 2px 8px rgba(0,0,0,0.06)",
                cursor: "pointer",
                outline: isSelected ? `2px solid ${m.colorSet.primary}` : "none",
                display: "flex",
                alignItems: "center",
                gap: spacing.md,
                padding: `${spacing.md} ${spacing.xl}`,
                letterSpacing: 0.5,
                opacity: isSelected ? 1 : 0.85,
                position: 'relative',
              }}
              aria-label={m.label}
            >
              <span style={{ fontSize: 32, marginRight: spacing.md }}>{m.icon}</span>
              <span>{m.label}</span>
              {isSelected && (
                <span
                  style={{
                    position: 'absolute',
                    right: 16,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    fontWeight: 900,
                    color: m.colorSet.primary,
                  }}
                >
                  ✓
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
      {selectedMode && (
        <div style={{ marginTop: 32, fontWeight: 600, color: '#333' }}>
          Selected mode: {modes.find(m => m.key === selectedMode)?.label}
        </div>
      )}
      <button
        style={{
          marginTop: 40,
          padding: '12px 32px',
          fontSize: fontSize.md,
          fontWeight: 700,
          borderRadius: radius.md,
          background: selectedMode ? '#222' : '#aaa',
          color: 'white',
          border: 'none',
          cursor: selectedMode ? 'pointer' : 'not-allowed',
          opacity: selectedMode ? 1 : 0.6,
          transition: 'background 0.2s, opacity 0.2s',
        }}
        disabled={!selectedMode}
        onClick={handleContinue}
      >
        Continue
      </button>
      <button
        style={{
          marginTop: 16,
          padding: '10px 24px',
          fontSize: fontSize.sm,
          fontWeight: 600,
          borderRadius: radius.sm,
          background: selectedMode ? '#f5f5f5' : '#eee',
          color: '#1976d2',
          border: '1px solid #1976d2',
          cursor: selectedMode ? 'pointer' : 'not-allowed',
          opacity: selectedMode ? 1 : 0.5,
        }}
        disabled={!selectedMode}
        onClick={handleEducation}
      >
        Learn about this mode
      </button>
    </ScreenContainer>
  );
}

export default ModeSelectScreen;
