declare const process: {
  env?: {
    SUPABASE_URL?: string;
    SUPABASE_ANON_KEY?: string;
  };
};

/**
 * Configure SUPABASE_URL et SUPABASE_ANON_KEY via Metro / .env.
 * Ne pas committer de clés en production.
 */
export const SUPABASE_URL = process?.env?.SUPABASE_URL ?? '';

export const SUPABASE_ANON_KEY = process?.env?.SUPABASE_ANON_KEY ?? '';

export const isSupabaseConfigured = (): boolean =>
  Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
