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

export const EXNESS_LINK = 'https://one.toexness.com/a/n9wg3rn5tx';
export const XM_LINK = 'https://clicks.pipaffiliates.com/c?c=1351354&l=en&p=1';
export const QUOTEX_LINK = 'https://broker-qx.pro/sign-up/?lid=2434658';
export const BINOLLA_LINK = 'https://binolla.com/signup?lid=30183';
export const IQ_OPTION_LINK = 'https://affiliate.iqoption.net/redir/?aff=843704&aff_model=revenue&afftrack=';
