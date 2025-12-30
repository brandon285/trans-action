// Centralized Supabase error handling utilities
// Usage: import { parseSupabaseError, getUserSafeError } from './supabaseErrorUtils';

import { PostgrestError } from '@supabase/supabase-js';

// Maps Supabase/Postgrest error codes to user-friendly messages
const ERROR_MAP: Record<string, string> = {
  '23505': 'This already exists.', // unique_violation
  '23503': 'Invalid reference.', // foreign_key_violation
  '23502': 'A required field is missing.', // not_null_violation
  '42501': 'You do not have permission to perform this action.', // insufficient_privilege
  '28P01': 'Invalid credentials.', // invalid_password
  '40001': 'Request could not be completed. Please try again.', // serialization_failure
  '429': 'You are sending requests too quickly. Please wait and try again.',
  '401': 'You are not authorized. Please log in again.',
  '404': 'Resource not found.',
  '500': 'A server error occurred. Please try again later.',
};

// Returns a user-safe error message for a Supabase/Postgrest error
export function getUserSafeError(error: PostgrestError | { code?: string; message?: string; status?: number } | null): string | undefined {
  if (!error) return undefined;
  // Prefer status code if present (runtime-guarded)
  let code = '';
  if (error && typeof (error as any) === 'object') {
    const status = 'status' in (error as any) ? (error as any).status : undefined;
    code = (status ? String(status) : '') || (error as any).code || '';
  }
  code = code.toString();
  if (code && ERROR_MAP[code]) return ERROR_MAP[code];
  // Fallback: generic message
  return 'Something went wrong. Please try again.';
}

// Logs detailed error info in development, suppresses in production
export function logSupabaseError(error: unknown, context?: string) {
  if (import.meta.env.MODE === 'development') {
    // eslint-disable-next-line no-console
    console.error(`[SupabaseError]${context ? ' [' + context + ']' : ''}`, error);
  }
}

// Parses and handles a Supabase/Postgrest error
export function parseSupabaseError(error: PostgrestError | { code?: string; message?: string; status?: number } | null, context?: string): string | undefined {
  logSupabaseError(error, context);
  return getUserSafeError(error);
}
