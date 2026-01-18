/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState, useEffect } from 'react';

export type Mode = 'cuffing' | 'thirst' | 'vibe' | null;

interface ModeContextType {
  mode: Mode;
  setMode: (mode: Mode) => void;
}

const ModeContext = createContext<ModeContextType | undefined>(undefined);

export const ModeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<Mode>(null);

  useEffect(() => {
    const stored = localStorage.getItem('selected_mode');
    if (stored === 'cuffing' || stored === 'thirst' || stored === 'vibe') {
      // Defer to avoid synchronous setState in effect
      setTimeout(() => setMode(stored), 0);
    }
    // else do nothing (null or invalid)
  }, []);

  return (
    <ModeContext.Provider value={{ mode, setMode }}>
      {children}
    </ModeContext.Provider>
  );
};

export function useMode() {
  const ctx = useContext(ModeContext);
  if (!ctx) throw new Error('useMode must be used within a ModeProvider');
  return ctx;
}
