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
  const { error } = await supabase
    .from(TABLE)
    .insert([{ user_id: userId, mode }]);
  // Ignore duplicate insert errors (race conditions)
  if (error && error.message && error.message.includes("duplicate")) return true;
  return !error;
}
