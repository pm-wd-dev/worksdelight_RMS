import { createClient } from "@supabase/supabase-js";
import { createBrowserClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Browser client with auth cookie handling
export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey);

// Plain client for server-side usage (API routes, etc.)
export const supabaseAdmin = createClient(supabaseUrl, supabaseAnonKey);
