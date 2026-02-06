// ============================================
// LANDING PAGE - TRADEEXZORT
// ============================================

import LandingPageClient from '@/components/landing/LandingPageClient';
import { createClient } from '@/lib/supabase/server';

export default async function HomePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return <LandingPageClient user={user} />;
}
