import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabaseClient";


// GateRouter: component-only logic to decide canonical routing
export default function GateRouter() {
  const navigate = useNavigate();
  const { session } = useAuth();
  const [status, setStatus] = useState<'pending' | 'done' | 'error'>('pending');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let mounted = true;
    let decided = false;
    const timeout = setTimeout(() => {
      if (!decided && mounted) {
        // Fallback: avoid a stuck "gate" page by navigating to mode-select
        // eslint-disable-next-line no-console
        console.warn('[GateRouter] Decision timed out; falling back to /mode-select');
        setErrorMessage('Routing timed out. Redirecting to mode selection.');
        setStatus('error');
        navigate('/mode-select', { replace: true });
        decided = true;
      }
    }, 5000);

    async function decide() {
      setStatus('pending');
      setErrorMessage(null);

      // Not authenticated -> login
      if (!session) {
        if (mounted) {
          navigate('/login', { replace: true });
          decided = true;
          setStatus('done');
        }
        return;
      }

      // Authenticated: fetch onboarding flag and selected mode from profile
      try {
        const { data } = await supabase
          .from('profiles')
          .select('onboarding_complete, mode')
          .eq('id', session.user.id)
          .maybeSingle();

        const onboardingComplete = Boolean(data?.onboarding_complete);
        const selectedMode = data?.mode ?? null;

        // Routing locked to profile state (read-only):
        // 1) If onboarding not complete -> onboarding
        if (!onboardingComplete) {
          if (mounted) {
            navigate('/onboarding', { replace: true });
            decided = true;
            setStatus('done');
          }
          return;
        }

        // 2) If onboarding complete but no mode -> mode-select
        if (!selectedMode) {
          if (mounted) {
            navigate('/mode-select', { replace: true });
            decided = true;
            setStatus('done');
          }
          return;
        }

        // 3) Otherwise -> go to /{mode}
        if (mounted) {
          navigate(`/${selectedMode}`, { replace: true });
          decided = true;
          setStatus('done');
        }
      } catch (err) {
        const e = err as any;
        // Detect PostgREST 400 (bad request) or column-related errors
        if (e?.status === 400 || (e?.message && /column/i.test(e.message))) {
          // eslint-disable-next-line no-console
          console.warn(
            '[GateRouter] Profile query failed with 400 or column error. If your database schema is out of date, run `supabase_add_onboarding_columns.sql` to add `onboarding_complete` and `mode` columns.'
          );
          setErrorMessage('Profile data appears to be missing required columns. Check database migrations.');
        } else {
          // eslint-disable-next-line no-console
          console.warn('[GateRouter] Profile query failed:', e?.message ?? e);
          setErrorMessage((e?.message ?? String(e)) as string);
        }
        if (mounted) {
          setStatus('error');
          navigate('/mode-select', { replace: true });
          decided = true;
        }
      }
    }
    decide();
    return () => { mounted = false; clearTimeout(timeout); };
  }, [session, navigate, attempt]);

  // Retry handler (button or online event triggers)
  function retryDecision() {
    setAttempt((a) => a + 1);
  }

  // If the browser comes back online, retry automatically
  useEffect(() => {
    function onOnline() {
      // eslint-disable-next-line no-console
      console.log('[GateRouter] Browser online; retrying routing decision');
      retryDecision();
    }
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, []);

  // Render a small status UI while deciding; this prevents the blank 'gate' page and gives feedback
  if (status === 'pending') {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          <div style={{ marginBottom: 8 }}>Checking your account...</div>
          <div style={{ fontSize: 12, opacity: 0.8 }}>If this takes more than a few seconds, check your network or database schema.</div>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div style={{ padding: 24 }}>
        <h3>Unable to complete routing</h3>
        <div style={{ marginTop: 8, color: 'var(--text-muted)' }}>{errorMessage ?? 'An unexpected error occurred.'}</div>
        <div style={{ marginTop: 12 }}>
          <button onClick={() => navigate('/mode-select')}>Continue to mode selection</button>
        </div>
      </div>
    );
  }

  return null;
}
