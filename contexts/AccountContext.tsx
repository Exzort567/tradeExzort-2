// ============================================
// ACCOUNT CONTEXT - GLOBAL ACCOUNT SELECTION
// ============================================

'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { TradingAccount, AccountStatus } from '@/types';
import { useAuth } from './AuthContext';
import { useAccounts } from '@/hooks/useAccounts';

interface AccountContextType {
  accounts: TradingAccount[];
  selectedAccountId: string | null; // null means "All Accounts"
  selectedAccount: TradingAccount | null;
  setSelectedAccountId: (id: string | null) => void;
  loading: boolean;
  error: string | null;
  addAccount: (data: import('@/types').AccountFormData) => Promise<TradingAccount | null>;
  editAccount: (id: string, data: Partial<import('@/types').AccountFormData>) => Promise<TradingAccount | null>;
  deleteAccount: (id: string) => Promise<boolean>;
  refreshAccounts: () => Promise<void>;
  updateAccountStatus: (id: string, status: AccountStatus, closureReason?: string) => Promise<TradingAccount | null>;
  updateLessonsLearned: (id: string, lessonsLearned: string) => Promise<TradingAccount | null>;
}

const AccountContext = createContext<AccountContextType | undefined>(undefined);

const SELECTED_ACCOUNT_KEY = 'trading-journal-selected-account';

export function AccountProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const {
    accounts,
    loading,
    error,
    addAccount,
    editAccount,
    deleteAccount,
    refreshAccounts,
    updateAccountStatus,
    updateLessonsLearned,
  } = useAccounts(user?.id || null);

  const [selectedAccountId, setSelectedAccountIdState] = useState<string | null>(null);

  // Load selected account from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(SELECTED_ACCOUNT_KEY);
      if (stored) {
        setSelectedAccountIdState(stored === 'all' ? null : stored);
      }
    }
  }, []);

  // Save selected account to localStorage when it changes
  const setSelectedAccountId = (id: string | null) => {
    setSelectedAccountIdState(id);
    if (typeof window !== 'undefined') {
      localStorage.setItem(SELECTED_ACCOUNT_KEY, id || 'all');
    }
  };

  // Verify selected account still exists
  useEffect(() => {
    if (selectedAccountId && accounts.length > 0) {
      const accountExists = accounts.some((a) => a.id === selectedAccountId);
      if (!accountExists) {
        setSelectedAccountId(null);
      }
    }
  }, [accounts, selectedAccountId]);

  const selectedAccount = selectedAccountId
    ? accounts.find((a) => a.id === selectedAccountId) || null
    : null;

  return (
    <AccountContext.Provider
      value={{
        accounts,
        selectedAccountId,
        selectedAccount,
        setSelectedAccountId,
        loading,
        error,
        addAccount,
        editAccount,
        deleteAccount,
        refreshAccounts,
        updateAccountStatus,
        updateLessonsLearned,
      }}
    >
      {children}
    </AccountContext.Provider>
  );
}

export function useAccountContext() {
  const context = useContext(AccountContext);
  if (context === undefined) {
    throw new Error('useAccountContext must be used within an AccountProvider');
  }
  return context;
}
