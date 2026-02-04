// ============================================
// DASHBOARD LAYOUT
// ============================================

'use client';

import { useAuth } from '@/contexts/AuthContext';
import { Sidebar } from '@/components/layout/Sidebar';
import { PageLoader } from '@/components/ui/LoadingSpinner';
import { AnimatedBackground } from '@/components/ui/AnimatedBackgrounds';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { loading } = useAuth();

  if (loading) {
    return <PageLoader />;
  }

  return (
    <div className="flex min-h-screen bg-background relative">
      <AnimatedBackground />
      <Sidebar />
      <main className="flex-1 min-h-screen overflow-auto relative z-10">
        <div className="container-padding pt-16 md:pt-6">{children}</div>
      </main>
    </div>
  );
}
