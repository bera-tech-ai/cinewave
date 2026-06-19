import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SECRET_KEY;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL is required");
}
if (!supabaseServiceKey) {
  throw new Error("SUPABASE_SECRET_KEY is required");
}

// Admin client with service role key - bypasses RLS, used server-side only
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// Public client with anon key - respects RLS
export const supabase = createClient(supabaseUrl, supabaseAnonKey || supabaseServiceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});
