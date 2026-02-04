// ============================================
// DASHBOARD LAYOUT
// ============================================

'use client';

import { useAuth } from '@/contexts/AuthContext';
import { AccountProvider } from '@/contexts/AccountContext';
import { Sidebar } from '@/components/layout/Sidebar';
import { PageLoader } from '@/components/ui/LoadingSpinner';
import { AnimatedBackground } from '@/components/ui/AnimatedBackgrounds';
import { useEffect } from 'react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { loading, user } = useAuth();

  // Expose user ID globally for console access
  useEffect(() => {
    if (user) {
      (window as any).__USER_ID__ = user.id;
      (window as any).__USER_EMAIL__ = user.email;
      console.log('🆔 User ID available at: window.__USER_ID__');
    }
  }, [user]);

  if (loading) {
    return <PageLoader />;
  }

  return (
    <AccountProvider>
      <div className="flex min-h-screen bg-background relative">
        <AnimatedBackground />
        <Sidebar />
        <main className="flex-1 min-h-screen overflow-auto relative z-10">
          <div className="container-padding pt-20 md:pt-6">{children}</div>
        </main>
      </div>
    </AccountProvider>
  );
}
