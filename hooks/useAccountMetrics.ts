// ============================================
// ACCOUNT METRICS HOOK
// ============================================

import { useMemo } from 'react';
import { Trade, TradingAccount, AccountMetrics } from '@/types';
import { calculateAccountMetrics } from '@/lib/accountMetrics';

/**
 * Hook to calculate real-time account metrics based on trades
 */
export function useAccountMetrics(
  account: TradingAccount | null,
  trades: Trade[]
): AccountMetrics | null {
  return useMemo(() => {
    if (!account) return null;
    return calculateAccountMetrics(account, trades);
  }, [account, trades]);
}

/**
 * Hook to calculate metrics for all accounts
 */
export function useAllAccountsMetrics(
  accounts: TradingAccount[],
  trades: Trade[]
): Map<string, AccountMetrics> {
  return useMemo(() => {
    const metricsMap = new Map<string, AccountMetrics>();
    
    accounts.forEach(account => {
      const metrics = calculateAccountMetrics(account, trades);
      if (metrics) {
        metricsMap.set(account.id, metrics);
      }
    });
    
    return metricsMap;
  }, [accounts, trades]);
}
