// ============================================
// SIDEBAR NAVIGATION COMPONENT
// ============================================

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  LineChart,
  Calendar,
  Plus,
  LogOut,
  Menu,
  X,
  Wallet,
  ClipboardCheck,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { AccountSelector } from '@/components/accounts/AccountSelector';
import { useState } from 'react';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/trades', label: 'Trades', icon: LineChart },
  { href: '/daily-plan', label: 'Daily Plan', icon: ClipboardCheck },
  { href: '/calendar', label: 'Calendar', icon: Calendar },
  { href: '/accounts', label: 'Accounts', icon: Wallet },
  { href: '/trades/new', label: 'Add Trade', icon: Plus },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter(); // Use useRouter for navigation
  const { user, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    router.push('/login'); // Redirect to login page after sign out
  };

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 right-4 z-50 md:hidden p-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-lg transition-colors"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/70 z-40 md:hidden backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 w-64 h-screen z-[45] transition-transform duration-300 bg-slate-900 border-r border-slate-700 ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
        style={{ 
          backgroundColor: 'rgb(15, 23, 42)',
          borderRight: '1px solid rgb(51, 65, 85)'
        }}
      >
        <div className="flex flex-col h-full p-4">
          {/* Logo */}
          <div className="flex flex-col items-center px-4 py-6 mb-4">
            <h1 className="text-2xl font-bold text-white tracking-wider">
              TradeExzort
            </h1>
            <p className="text-xs text-slate-300 mt-1.5 tracking-wide">
              Master Your Trades
            </p>
          </div>

          {/* Account Selector */}
          <div className="px-2 mb-4">
            <AccountSelector />
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1.5">{navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`sidebar-link ${isActive ? 'active' : ''}`}
                >
                  <Icon size={20} className="shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* User info & logout */}
          <div className="border-t border-white/10 pt-3 mt-3">
            <div className="px-3 py-2 mb-2">
              <p className="text-xs text-white/50 font-medium">Signed in as</p>
              <p className="text-sm text-white font-medium truncate mt-0.5">
                {user?.email || 'Loading...'}
              </p>
            </div>
            <button
              onClick={handleSignOut}
              className="sidebar-link w-full text-left hover:bg-red-500/20 justify-start"
            >
              <LogOut size={20} className="shrink-0" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
