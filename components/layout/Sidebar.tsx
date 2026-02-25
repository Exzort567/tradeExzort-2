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
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { AccountSelector } from '@/components/accounts/AccountSelector';
import { useState, useEffect } from 'react';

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
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('sidebar-collapsed') === 'true';
    }
    return false;
  });

  useEffect(() => {
    localStorage.setItem('sidebar-collapsed', String(isCollapsed));
  }, [isCollapsed]);

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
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

      {/* Show sidebar button when collapsed on desktop */}
      {isCollapsed && (
        <button
          onClick={() => setIsCollapsed(false)}
          className="hidden md:flex fixed top-4 left-4 z-50 p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 shadow-lg transition-all"
          title="Show sidebar"
        >
          <PanelLeftOpen size={20} />
        </button>
      )}

      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/70 z-40 md:hidden backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 h-screen z-[45] transition-all duration-300 bg-slate-900 border-r border-slate-700 ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        } ${isCollapsed ? 'md:hidden' : 'w-64'}`}
        style={{ 
          backgroundColor: 'rgb(15, 23, 42)',
          borderRight: '1px solid rgb(51, 65, 85)'
        }}
      >
        <div className="flex flex-col h-full p-4">
          {/* Logo + Collapse button */}
          <div className="flex flex-col items-center px-4 py-6 mb-4 relative">
            <h1 className="text-2xl font-bold text-white tracking-wider">
              TradeExzort
            </h1>
            <p className="text-xs text-slate-300 mt-1.5 tracking-wide">
              Master Your Trades
            </p>
            {/* Desktop collapse button */}
            <button
              onClick={() => setIsCollapsed(true)}
              className="hidden md:flex absolute -right-2 top-2 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/50 transition-all"
              title="Hide sidebar"
            >
              <PanelLeftClose size={18} />
            </button>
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
