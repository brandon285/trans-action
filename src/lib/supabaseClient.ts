import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseUrl.startsWith('http')) {
  console.error('Invalid Supabase URL:', supabaseUrl);
}

// Diagnostic: indicate whether supabase env vars are present (do NOT log secret values)
if (import.meta.env.DEV) {
  // eslint-disable-next-line no-console
  console.debug('[supabaseClient] env present:', {
    supabaseUrl: !!supabaseUrl,
    supabaseAnonKey: !!supabaseAnonKey,
  });
}

export const supabase = createClient(
  supabaseUrl || '',
  supabaseAnonKey || ''
);

// DEV: optional auto-login for local development. Enabled when VITE_DEV_AUTO_LOGIN=true.
if (import.meta.env.DEV === true && import.meta.env.VITE_DEV_AUTO_LOGIN === 'true') {
  (async () => {
    try {
      const email = import.meta.env.VITE_DEV_AUTO_LOGIN_EMAIL || 'dev@transaction.local';
      const password = import.meta.env.VITE_DEV_AUTO_LOGIN_PASSWORD || 'DevPassword123!';
      // eslint-disable-next-line no-console
      console.debug('[supabaseClient] DEV auto-login enabled (email present:', !!email, ')');

      const { data: sessionData } = await supabase.auth.getSession();
      if (sessionData?.session) {
        // already signed in
        return;
      }

      // Try sign-in
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        // If sign-in fails, attempt sign-up (convenience for local-only testing). If signUp requires email verification, a follow-up signIn might still fail.
        // eslint-disable-next-line no-console
        console.debug('[supabaseClient] DEV auto-login signIn failed:', error.message);
        try {
          const { error: signupErr } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
          if (signupErr) {
            // eslint-disable-next-line no-console
            console.debug('[supabaseClient] DEV auto-login signUp failed:', signupErr.message);
            return;
          }
          // After sign-up, try sign-in again
          const { error: secondErr } = await supabase.auth.signInWithPassword({ email, password });
          if (secondErr) {
            // eslint-disable-next-line no-console
            console.debug('[supabaseClient] DEV auto-login second signIn failed:', secondErr.message);
            return;
          }
        } catch (e) {
          // eslint-disable-next-line no-console
          console.debug('[supabaseClient] DEV auto-login error during signup/signin:', e);
        }
      }
    } catch (e) {
      // eslint-disable-next-line no-console
      console.debug('[supabaseClient] DEV auto-login unexpected error:', e);
    }
  })();
}
