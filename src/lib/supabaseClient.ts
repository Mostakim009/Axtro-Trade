import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export const EXNESS_LINK = 'https://one.exnessonelink.com/a/n9wg3rn5tx';
export const QUOTEX_LINK = 'https://broker-qx.pro/sign-up/?lid=897009';
export const XM_LINK = 'https://www.xmglobal.com/referral?token=rJEL-PwkwFa5XXPx8wLkuw';
