import { supabase } from "@/lib/supabaseClient";
import { parseSupabaseError } from "./supabaseErrorUtils";

// Minimum password policy
const MIN_PASSWORD_LENGTH = 8;

export async function signUpWithEmail(email: string, password: string) {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return { error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.` };
  }
  // Supabase will send a verification email by default
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: window.location.origin }
  });
  if (error) {
    return { error: parseSupabaseError(error, "signUpWithEmail") };
  }
  return { data, error: null };
}

export async function signInWithEmail(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return { error: parseSupabaseError(error, "signInWithEmail") };
  }
  // Enforce email verification
  if (data.user && !data.user.email_confirmed_at) {
    return { error: "Please verify your email before signing in." };
  }
  return { data, error: null };
}

// Disable unused providers (no OAuth calls exported)
