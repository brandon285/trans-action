// import { createClient } from '@supabase/supabase-js';
import type { Session, User } from '@supabase/supabase-js';
import { create } from 'zustand';
import { supabase } from '@/lib/supabaseClient';
const DEBUG = import.meta.env.DEV;

interface AuthState {
  session: Session | null;
  user: User | null;
  hydrated: boolean;
  hydrate: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  user: null,
  hydrated: false,
  hydrate: async () => {
    // === DIAGNOSTIC: AUTH EFFECT RUN ===
    if (DEBUG) console.log("AUTH EFFECT RUN");
    // Only hydrate once
    set((state) => {
      if (state.hydrated) return state;
      return state;
    });
    const { data } = await supabase.auth.getSession();
    set({
      session: data.session ?? null,
      user: data.session?.user ?? null,
      hydrated: true,
    });
    // Listen for auth state changes
    supabase.auth.onAuthStateChange(async (_event, session) => {
      if (DEBUG) console.log("AUTH STATE CHANGED", session);
      set({
        session: session ?? null,
        user: session?.user ?? null,
        hydrated: true, // Always set hydrated true on any auth state change
      });

      // Authoritative profile creation: only here we upsert a minimal profile once on auth
      try {
        const user = session?.user ?? null;
        if (user && user.id) {
          await supabase.from('profiles').upsert({ id: user.id, email: user.email }, { onConflict: 'id' });
          if (DEBUG) console.log('[authStore] Upserted profile for', user.id);
        }
      } catch (e) {
        // Don't throw; fallback to client-side handling is elsewhere
        if (DEBUG) console.warn('[authStore] Failed to upsert profile:', e);
      }
    });
  },
}));
