import { createBrowserClient } from "@supabase/ssr";

const supabaseUrl = 
  (import.meta as any).env?.NEXT_PUBLIC_SUPABASE_URL || 
  (import.meta as any).env?.VITE_SUPABASE_URL || 
  "https://xnfqxohqwxrffawlvato.supabase.co";

const supabaseKey = 
  (import.meta as any).env?.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || 
  (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || 
  "sb_publishable_KaaaHTRWR7rYxL0xB2xm7A_-uqzjs-Z";

export const createClient = () =>
  createBrowserClient(
    supabaseUrl,
    supabaseKey
  );
