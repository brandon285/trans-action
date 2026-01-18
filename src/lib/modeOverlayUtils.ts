import { supabase } from './supabaseClient';
import { getUserId } from './userUtils';
import type { ModeKey } from '../config/modeConfig';

const TABLE = 'user_mode_overlay_ack';

export async function hasAcknowledgedOverlay(mode: ModeKey): Promise<boolean> {
  const userId = await getUserId();
  if (!userId) return false;
  const { data, error } = await supabase
    .from(TABLE)
    .select('id')
    .eq('user_id', userId)
    .eq('mode', mode)
    .maybeSingle();
  return !!data && !error;
}

export async function acknowledgeOverlay(mode: ModeKey): Promise<boolean> {
  const userId = await getUserId();
  if (!userId) return false;
  try {
    // Use upsert with an explicit onConflict to avoid 409 Conflict when the row already exists
    const { error } = await supabase
      .from(TABLE)
      .upsert([{ user_id: userId, mode }], { onConflict: 'user_id,mode' });

    if (error) {
      // Treat duplicate-related errors as success for idempotency
      // eslint-disable-next-line no-console
      console.debug('[acknowledgeOverlay] upsert error:', error);
      if (error.message && /duplicate/i.test(error.message)) return true;
      // If the request was forbidden (403) it's often an RLS/permission issue in DEV; treat it as acknowledged in DEV to avoid blocking the UI
      const status = (error as any)?.status || (error as any)?.code || null;
      if (status === 403) {
        // eslint-disable-next-line no-console
        console.debug('[acknowledgeOverlay] 403 Forbidden — treating as acknowledged in DEV');
        return import.meta.env.DEV ? true : false;
      }
      return false;
    }

    return true;
  } catch (e: any) {
    // eslint-disable-next-line no-console
    console.debug('[acknowledgeOverlay] unexpected error:', e);
    // Consider conflict-like failures as acknowledged to avoid blocking DEV flows
    if (e?.status === 409) return true;
    return false;
  }
}
