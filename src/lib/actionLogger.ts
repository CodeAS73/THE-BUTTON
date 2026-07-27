import { saveActionToSupabase, saveEntityToSupabase } from './supabase';

/**
 * Universal Action Logger for Safe Buy Platform.
 * Logs any user interaction or system state transition directly to Supabase backend tables.
 */
export async function logUserAction(
  actionType: string,
  moduleName: string,
  actorName: string = 'Operator',
  details: Record<string, any> = {}
) {
  // Fire and forget logging so UI operations remain lightning fast
  saveActionToSupabase({
    action_type: actionType,
    module: moduleName,
    actor_name: actorName,
    details,
    timestamp: new Date().toISOString()
  }).catch(err => console.warn('Supabase action log notice:', err));

  // Also notify server endpoint if needed
  try {
    fetch('/api/supabase/action', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action_type: actionType,
        module: moduleName,
        actor_name: actorName,
        details
      })
    }).catch(() => {});
  } catch (e) {}
}

/**
 * Automatically persist modified entities (merchants, products, orders, etc.) to Supabase backend
 */
export async function persistEntityToSupabase(tableName: string, data: any) {
  return saveEntityToSupabase(tableName, data);
}
