/**
 * Supabase Client Configuration - DISABLED
 *
 * This file has been modified to disable Supabase operations and use localStorage instead.
 * The original Supabase code is preserved (commented out) for future use.
 *
 * To re-enable Supabase:
 * 1. Uncomment the Supabase client initialization below
 * 2. Set up VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY environment variables
 * 3. Update components to use supabase client instead of localStorage services
 */

// =============================================================================
// ORIGINAL SUPABASE CLIENT - PRESERVED FOR FUTURE USE
// Uncomment this section when re-enabling Supabase:
//
// import { createClient } from '@supabase/supabase-js';
//
// const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
// const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
//
// if (!supabaseUrl || !supabaseAnonKey) {
//   throw new Error('Missing Supabase environment variables');
// }
//
// export const supabase = createClient(supabaseUrl, supabaseAnonKey);
// =============================================================================

// Placeholder export to prevent import errors in files that still reference supabase
// This will log a warning if any code tries to use it
export const supabase = new Proxy({} as Record<string, unknown>, {
  get(_, prop) {
    console.warn(`[Supabase Disabled] Attempted to access supabase.${String(prop)} - Use localStorage services instead`);
    return () => {
      console.warn('[Supabase Disabled] Supabase operations are disabled. Use localStorage services from src/lib/localStorage.ts');
      return Promise.resolve({ data: null, error: new Error('Supabase is disabled') });
    };
  },
});

// =============================================================================
// TYPE INTERFACES - These are still exported for use with localStorage
// =============================================================================

export interface ActivePlayer {
  id: string;
  player_name: string;
  play_duration: number;
  remaining_time: number;
  is_paused: boolean;
  started_at: string;
  last_updated: string;
  created_at: string;
}

export interface WaitingPlayer {
  id: string;
  player_name: string;
  play_duration: number;
  queue_position: number;
  created_at: string;
}

export interface ArenaSettings {
  id: string;
  max_capacity: number;
  updated_at: string;
}
