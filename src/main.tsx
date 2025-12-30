
// === DIAGNOSTIC HARD STOP: MAIN EXECUTED ===
const DEBUG = import.meta.env.DEV;
if (DEBUG) console.warn('MAIN EXECUTED', Date.now());

// === DEV-ONLY: Unregister all service workers and clear caches before React renders ===
if (import.meta.env.DEV && typeof window !== 'undefined') {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(regs => {
      for (const reg of regs) {
        reg.unregister().then(() => {
          console.warn('DEV: Service worker unregistered', reg);
        });
      }
    });
  }
  if ('caches' in window) {
    caches.keys().then(keys => {
      for (const key of keys) {
        caches.delete(key).then(() => {
          console.warn('DEV: Cache deleted', key);
        });
      }
    });
  }
}
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './app/App';
import { ModeProvider } from './modes/ModeContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';

// --- ENVIRONMENT VALIDATION ---
const requiredEnv = ["VITE_API_URL", "VITE_APP_ENV"];
const missing = requiredEnv.filter((key) => !import.meta.env[key]);
if (missing.length > 0) {
  // === DIAGNOSTIC: DEV env throw neutralized ===
  if (import.meta.env.DEV) {
    // eslint-disable-next-line no-console
    console.warn(
      `\n[ENV WARNING] Missing required environment variables: ${missing.join(", ")}.\n` +
      `App running in degraded dev mode.\n`
    );
  } else {
    // eslint-disable-next-line no-console
    console.error(
      `\n[ENV ERROR] Missing required environment variables: ${missing.join(", ")}.\n` +
      `Please check your .env or Vite config. App will not start.\n`
    );
    throw new Error("Missing required environment variables: " + missing.join(", "));
  }
}

createRoot(document.getElementById('root')!).render(
  // === DIAGNOSTIC HARD STOP: StrictMode removed, BrowserRouter only, AuthProvider and ModeProvider added ===
  <BrowserRouter>
    <AuthProvider>
      <ModeProvider>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </ModeProvider>
    </AuthProvider>
  </BrowserRouter>
);
