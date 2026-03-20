// ============================================
// ACCOUNT SELECTOR COMPONENT
// ============================================

'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Wallet, Check, Building2, Trophy, User, Skull, CheckCircle2 } from 'lucide-react';
import { useAccountContext } from '@/contexts/AccountContext';
import { TradingAccount } from '@/types';

interface AccountSelectorProps {
  className?: string;
  compact?: boolean;
}

export function AccountSelector({ className = '', compact = false }: AccountSelectorProps) {
  const { accounts, selectedAccountId, selectedAccount, setSelectedAccountId, loading } = useAccountContext();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const activeAccounts = accounts.filter((a) => !a.status || a.status === 'active');
  const closedAccounts = accounts.filter((a) => a.status === 'passed' || a.status === 'breached');

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getAccountIcon = (account: TradingAccount) => {
    switch (account.accountType) {
      case 'challenge':
        return <Trophy size={16} className="text-yellow-400" />;
      case 'funded':
        return <Building2 size={16} className="text-green-400" />;
      case 'personal':
        return <User size={16} className="text-blue-400" />;
      default:
        return <Wallet size={16} className="text-slate-400" />;
    }
  };

  const getAccountTypeLabel = (account: TradingAccount) => {
    switch (account.accountType) {
      case 'challenge':
        return 'Challenge';
      case 'funded':
        return 'Funded';
      case 'personal':
        return 'Personal';
      default:
        return 'Account';
    }
  };

  const formatBalance = (balance: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(balance);
  };

  if (loading) {
    return (
      <div className={`h-10 bg-slate-800/50 rounded-lg animate-pulse ${className}`} />
    );
  }

  return (
    <div ref={dropdownRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 w-full px-3 py-2 bg-slate-800/50 hover:bg-slate-700/50 border border-slate-700 rounded-lg text-white transition-all ${
          compact ? 'text-xs' : 'text-sm'
        }`}
      >
        <Wallet size={compact ? 14 : 16} className="text-slate-400 shrink-0" />
        <span className="flex-1 text-left truncate">
          {selectedAccount ? selectedAccount.name : 'All Accounts'}
        </span>
        <ChevronDown
          size={compact ? 14 : 16}
          className={`text-slate-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-slate-900 border border-slate-700 rounded-xl shadow-xl z-50 overflow-hidden">
          {/* All Accounts Option */}
          <button
            onClick={() => {
              setSelectedAccountId(null);
              setIsOpen(false);
            }}
            className={`flex items-center gap-3 w-full px-3 py-2.5 hover:bg-slate-800 transition-colors text-left ${
              !selectedAccountId ? 'bg-blue-500/10' : ''
            }`}
          >
            <Wallet size={16} className="text-slate-400 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white">All Accounts</p>
              <p className="text-xs text-slate-400">View combined stats</p>
            </div>
            {!selectedAccountId && <Check size={16} className="text-blue-400 shrink-0" />}
          </button>

          {activeAccounts.length > 0 && (
            <div className="border-t border-slate-700">
              <p className="px-3 py-1.5 text-xs font-medium text-slate-500 uppercase tracking-wider">
                Your Accounts
              </p>
              {activeAccounts.map((account) => (
                <button
                  key={account.id}
                  onClick={() => {
                    setSelectedAccountId(account.id);
                    setIsOpen(false);
                  }}
                  className={`flex items-center gap-3 w-full px-3 py-2.5 hover:bg-slate-800 transition-colors text-left ${
                    selectedAccountId === account.id ? 'bg-blue-500/10' : ''
                  }`}
                >
                  {getAccountIcon(account)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{account.name}</p>
                    <p className="text-xs text-slate-400">
                      {getAccountTypeLabel(account)} • {formatBalance(account.balance)}
                    </p>
                  </div>
                  {selectedAccountId === account.id && (
                    <Check size={16} className="text-blue-400 shrink-0" />
                  )}
                </button>
              ))}
            </div>
          )}

          {closedAccounts.length > 0 && (
            <div className="border-t border-slate-700">
              <p className="px-3 py-1.5 text-xs font-medium text-slate-500 uppercase tracking-wider">
                Closed Accounts
              </p>
              {closedAccounts.map((account) => {
                const isPassed = account.status === 'passed';
                return (
                  <button
                    key={account.id}
                    onClick={() => {
                      setSelectedAccountId(account.id);
                      setIsOpen(false);
                    }}
                    className={`flex items-center gap-3 w-full px-3 py-2.5 hover:bg-slate-800 transition-colors text-left ${
                      selectedAccountId === account.id ? 'bg-blue-500/10' : ''
                    }`}
                  >
                    {isPassed ? (
                      <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                    ) : (
                      <Skull size={16} className="text-red-400 shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{account.name}</p>
                      <p className="text-xs text-slate-400">
                        {isPassed ? 'Passed' : 'Breached'} • {formatBalance(account.balance)}
                      </p>
                    </div>
                    {selectedAccountId === account.id && (
                      <Check size={16} className="text-blue-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {accounts.length === 0 && (
            <div className="border-t border-slate-700 p-3 text-center">
              <p className="text-sm text-slate-400">No accounts created yet</p>
              <a
                href="/accounts"
                className="text-sm text-blue-400 hover:text-blue-300 mt-1 inline-block"
              >
                Create your first account
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
