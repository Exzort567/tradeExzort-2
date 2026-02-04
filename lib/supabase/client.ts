// ============================================
// SUPABASE CLIENT - BROWSER
// ============================================

import { createBrowserClient } from '@supabase/ssr';

// Create Supabase client for browser-side usage
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
