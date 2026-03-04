// ============================================
// ACCOUNTS HOOK - CRUD OPERATIONS
// ============================================

'use client';

import { useState, useEffect, useCallback } from 'react';
import { TradingAccount, AccountFormData, AccountStatus } from '@/types';
import {
  getAccounts as fetchAccounts,
  saveAccount as storeAccount,
  updateAccount as modifyAccount,
  deleteAccount as removeAccount,
  getAccount as fetchAccount,
  updateAccountStatus as changeAccountStatus,
  updateAccountLessons as changeAccountLessons,
} from '@/lib/storage/accounts';

export function useAccounts(userId: string | null) {
  const [accounts, setAccounts] = useState<TradingAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch all accounts on mount and when userId changes
  useEffect(() => {
    if (!userId) {
      setAccounts([]);
      setLoading(false);
      return;
    }

    const loadAccounts = async () => {
      try {
        setLoading(true);
        const data = await fetchAccounts(userId);
        setAccounts(data);
        setError(null);
      } catch (err) {
        console.error('Error loading accounts:', err);
        setError('Failed to load accounts');
      } finally {
        setLoading(false);
      }
    };

    loadAccounts();
  }, [userId]);

  // Add a new account
  const addAccount = useCallback(
    async (accountData: AccountFormData): Promise<TradingAccount | null> => {
      if (!userId) return null;

      try {
        const newAccount = await storeAccount(userId, accountData);
        setAccounts((prev) => [newAccount, ...prev]);
        return newAccount;
      } catch (err) {
        console.error('Error saving account:', err);
        setError('Failed to save account');
        return null;
      }
    },
    [userId]
  );

  // Update an existing account
  const editAccount = useCallback(
    async (
      accountId: string,
      accountData: Partial<AccountFormData>
    ): Promise<TradingAccount | null> => {
      if (!userId) return null;

      try {
        const updatedAccount = await modifyAccount(accountId, userId, accountData);
        if (updatedAccount) {
          setAccounts((prev) =>
            prev.map((a) => (a.id === accountId ? updatedAccount : a))
          );
        }
        return updatedAccount;
      } catch (err) {
        console.error('Error updating account:', err);
        setError('Failed to update account');
        return null;
      }
    },
    [userId]
  );

  // Delete an account
  const deleteAccount = useCallback(
    async (accountId: string): Promise<boolean> => {
      if (!userId) return false;

      try {
        const success = await removeAccount(accountId, userId);
        if (success) {
          setAccounts((prev) => prev.filter((a) => a.id !== accountId));
        }
        return success;
      } catch (err) {
        console.error('Error deleting account:', err);
        setError('Failed to delete account');
        return false;
      }
    },
    [userId]
  );

  // Get a single account
  const getAccount = useCallback(
    async (accountId: string): Promise<TradingAccount | null> => {
      if (!userId) return null;

      try {
        return await fetchAccount(accountId, userId);
      } catch (err) {
        console.error('Error fetching account:', err);
        return null;
      }
    },
    [userId]
  );

  // Refresh accounts from storage
  const refreshAccounts = useCallback(async () => {
    if (!userId) return;

    try {
      setLoading(true);
      const data = await fetchAccounts(userId);
      setAccounts(data);
      setError(null);
    } catch (err) {
      console.error('Error refreshing accounts:', err);
      setError('Failed to refresh accounts');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // Update account status (active/passed/breached)
  const updateAccountStatus = useCallback(
    async (
      accountId: string,
      status: AccountStatus,
      closureReason?: string
    ): Promise<TradingAccount | null> => {
      if (!userId) return null;

      try {
        const updatedAccount = await changeAccountStatus(accountId, userId, status, closureReason);
        if (updatedAccount) {
          setAccounts((prev) =>
            prev.map((a) => (a.id === accountId ? updatedAccount : a))
          );
        }
        return updatedAccount;
      } catch (err) {
        console.error('Error updating account status:', err);
        setError('Failed to update account status');
        return null;
      }
    },
    [userId]
  );

  // Update lessons learned for a closed account
  const updateLessonsLearned = useCallback(
    async (
      accountId: string,
      lessonsLearned: string
    ): Promise<TradingAccount | null> => {
      if (!userId) return null;

      try {
        const updatedAccount = await changeAccountLessons(accountId, userId, lessonsLearned);
        if (updatedAccount) {
          setAccounts((prev) =>
            prev.map((a) => (a.id === accountId ? updatedAccount : a))
          );
        }
        return updatedAccount;
      } catch (err) {
        console.error('Error updating lessons learned:', err);
        setError('Failed to update lessons learned');
        return null;
      }
    },
    [userId]
  );

  return {
    accounts,
    loading,
    error,
    addAccount,
    editAccount,
    deleteAccount,
    getAccount,
    refreshAccounts,
    updateAccountStatus,
    updateLessonsLearned,
  };
}
