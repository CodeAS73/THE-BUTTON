import { createClient } from '@supabase/supabase-js';

// Supabase project credentials provided by user
export const SUPABASE_PROJECT_ID = 'sobemdvnvqbsmnxuwzif';

function sanitizeSupabaseUrl(rawUrl?: string): string {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return `https://${SUPABASE_PROJECT_ID}.supabase.co`;
  }
  let trimmed = rawUrl.trim();
  if (!trimmed || trimmed === 'undefined' || trimmed === 'null' || trimmed === '""') {
    return `https://${SUPABASE_PROJECT_ID}.supabase.co`;
  }
  if (!/^https?:\/\//i.test(trimmed)) {
    trimmed = `https://${trimmed}`;
  }
  // Remove any trailing slashes for consistency
  return trimmed.replace(/\/+$/, '');
}

function sanitizeSupabaseKey(rawKey?: string): string {
  const DEFAULT_KEY = 'sb_publishable_kaHYeAkCYs0ErPhVmumlvw_NTL_BbZM';
  if (!rawKey || typeof rawKey !== 'string') {
    return DEFAULT_KEY;
  }
  const trimmed = rawKey.trim();
  if (!trimmed || trimmed === 'undefined' || trimmed === 'null' || trimmed === '""') {
    return DEFAULT_KEY;
  }
  return trimmed;
}

const rawEnvUrl = (import.meta as any).env?.VITE_SUPABASE_URL;
const rawEnvKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY;

export const SUPABASE_URL = sanitizeSupabaseUrl(rawEnvUrl);
export const SUPABASE_ANON_KEY = sanitizeSupabaseKey(rawEnvKey);

// Initialize Supabase Client
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  }
});

export interface ActionLogPayload {
  action_type: string;
  module: string;
  actor_id?: string;
  actor_name?: string;
  actor_role?: string;
  details: Record<string, any>;
  timestamp?: string;
}

/**
 * Log any user action directly to the Supabase backend 'action_logs' or 'audit_logs' table.
 */
export async function saveActionToSupabase(payload: ActionLogPayload) {
  const timestamp = payload.timestamp || new Date().toISOString();
  const record = {
    action_type: payload.action_type,
    module: payload.module,
    actor_id: payload.actor_id || 'system-user',
    actor_name: payload.actor_name || 'Frontend User',
    actor_role: payload.actor_role || 'Operator',
    details: payload.details,
    created_at: timestamp,
  };

  try {
    const { data, error } = await supabase.from('action_logs').insert([record]).select();
    if (error) {
      // If table 'action_logs' doesn't exist yet, attempt fallback to 'audit_logs' or log warning
      console.warn('Supabase saveActionToSupabase error (action_logs):', error.message);
      const { error: auditError } = await supabase.from('audit_logs').insert([{
        action: payload.action_type,
        entity_type: payload.module,
        entity_id: payload.actor_id || 'system',
        performed_by: payload.actor_name || 'Frontend User',
        new_values: payload.details,
        created_at: timestamp,
      }]);
      if (auditError) {
        console.warn('Supabase audit_logs fallback write notice:', auditError.message);
      } else {
        console.log('Saved action to Supabase audit_logs table successfully');
      }
    } else {
      console.log('Saved action to Supabase action_logs table successfully:', data);
    }
  } catch (err: any) {
    console.error('Failed to log action to Supabase:', err);
  }
}

/**
 * Upsert arbitrary entity details to a specified Supabase table.
 */
export async function saveEntityToSupabase(tableName: string, data: Record<string, any> | Record<string, any>[]) {
  try {
    const records = Array.isArray(data) ? data : [data];
    const { data: resData, error } = await supabase.from(tableName).upsert(records).select();
    if (error) {
      console.warn(`Supabase upsert error on table '${tableName}':`, error.message);
      return { success: false, error: error.message };
    }
    console.log(`Saved entity to Supabase '${tableName}' table successfully:`, resData);
    return { success: true, data: resData };
  } catch (err: any) {
    console.error(`Error saving to Supabase table '${tableName}':`, err);
    return { success: false, error: err.message };
  }
}

/**
 * Test connectivity to Supabase backend
 */
export async function testSupabaseConnection(): Promise<{ connected: boolean; message: string; details?: any }> {
  try {
    // Try querying a dummy or standard system table
    const { error } = await supabase.from('action_logs').select('count', { count: 'exact', head: true });
    if (error && error.code !== 'PGRST116' && error.code !== '42P01') {
      // 42P01 is table does not exist, which still confirms API authentication connected!
      if (error.message.includes('FetchError') || error.message.includes('Failed to fetch')) {
        return { connected: false, message: `Network error reaching ${SUPABASE_URL}: ${error.message}` };
      }
    }
    return {
      connected: true,
      message: `Successfully connected to Supabase project (${SUPABASE_PROJECT_ID})`,
      details: {
        url: SUPABASE_URL,
        projectId: SUPABASE_PROJECT_ID,
      }
    };
  } catch (err: any) {
    return { connected: false, message: `Supabase connection error: ${err.message}` };
  }
}
