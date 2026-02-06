// ============================================
// ACCOUNT METRICS CALCULATION UTILITIES
// ============================================

import { Trade, TradingAccount, ChallengeAccount, FundedAccount, PersonalAccount, AccountMetrics } from '@/types';
import { parseISO, isAfter, isBefore, startOfDay, set } from 'date-fns';
import { toZonedTime, fromZonedTime } from 'date-fns-tz';

const PHILIPPINE_TIMEZONE = 'Asia/Manila';

/**
 * Get the last 5am Philippine time reset point
 */
export function getLastDailyResetTime(): Date {
  const now = new Date();
  const philippineNow = toZonedTime(now, PHILIPPINE_TIMEZONE);
  
  // Set to 5am Philippine time today
  let resetTime = set(philippineNow, {
    hours: 5,
    minutes: 0,
    seconds: 0,
    milliseconds: 0,
  });
  
  // If current time is before 5am, go back to yesterday's 5am
  if (philippineNow.getHours() < 5) {
    resetTime = new Date(resetTime.getTime() - 24 * 60 * 60 * 1000);
  }
  
  return fromZonedTime(resetTime, PHILIPPINE_TIMEZONE);
}

/**
 * Calculate daily loss from trades since last reset
 */
export function calculateDailyLoss(trades: Trade[], lastResetDate: string): number {
  const resetTime = parseISO(lastResetDate);
  
  const todayTrades = trades.filter(trade => {
    const tradeDate = parseISO(trade.tradeDate);
    return isAfter(tradeDate, resetTime) || tradeDate.getTime() === resetTime.getTime();
  });
  
  // Sum only losses for daily loss calculation
  return todayTrades
    .filter(t => t.pnl < 0)
    .reduce((sum, t) => sum + Math.abs(t.pnl), 0);
}

/**
 * Calculate total PnL from all trades
 */
export function calculateTotalPnL(trades: Trade[]): number {
  return trades.reduce((sum, t) => sum + t.pnl, 0);
}

/**
 * Calculate current balance based on initial balance and trades
 */
export function calculateCurrentBalance(initialBalance: number, trades: Trade[]): number {
  const totalPnL = calculateTotalPnL(trades);
  return initialBalance + totalPnL;
}

/**
 * Calculate max loss from starting balance
 */
export function calculateMaxLoss(startingBalance: number, totalPnL: number): number {
  // Max loss is the total drawdown from starting balance
  return Math.abs(Math.min(0, totalPnL));
}

/**
 * Calculate account metrics for dashboard display
 */
export function calculateAccountMetrics(
  account: TradingAccount | null,
  trades: Trade[]
): AccountMetrics | null {
  if (!account) return null;

  const accountTrades = trades.filter(t => t.accountId === account.id);
  const totalPnL = calculateTotalPnL(accountTrades);
  
  // For all account types
  const startingBalance = account.balance; // Original balance from form
  const currentBalance = startingBalance + totalPnL;

  if (account.accountType === 'personal') {
    return {
      currentBalance,
      startingBalance,
      totalPnL,
      dailyLoss: 0,
      maxDailyLossLimit: 0,
      maxDrawdownLimit: 0,
      currentDrawdown: 0,
      dailyLossPercentage: 0,
      maxDrawdownPercentage: 0,
      isViolatingDailyLoss: false,
      isViolatingMaxDrawdown: false,
    };
  }

  // For funded and challenge accounts
  const fundedOrChallengeAccount = account as FundedAccount | ChallengeAccount;
  const initialBalance = fundedOrChallengeAccount.initialBalance || startingBalance;
  
  // Calculate daily loss
  const lastResetDate = fundedOrChallengeAccount.dailyLossResetDate || account.createdAt;
  const dailyLoss = calculateDailyLoss(accountTrades, lastResetDate);
  
  // Calculate current drawdown (total loss from peak)
  const currentDrawdown = calculateMaxLoss(initialBalance, totalPnL);
  
  // Calculate dollar limits from percentages
  const maxDailyLossLimit = (initialBalance * fundedOrChallengeAccount.maxDailyDrawdown) / 100;
  const maxDrawdownLimit = (initialBalance * fundedOrChallengeAccount.maxDrawdown) / 100;
  
  // Calculate current percentages
  const dailyLossPercentage = (dailyLoss / initialBalance) * 100;
  const maxDrawdownPercentage = (currentDrawdown / initialBalance) * 100;
  
  // Check violations
  const isViolatingDailyLoss = dailyLoss > maxDailyLossLimit;
  const isViolatingMaxDrawdown = currentDrawdown > maxDrawdownLimit;

  const metrics: AccountMetrics = {
    currentBalance,
    startingBalance: initialBalance,
    totalPnL,
    dailyLoss,
    maxDailyLossLimit,
    maxDrawdownLimit,
    currentDrawdown,
    dailyLossPercentage,
    maxDrawdownPercentage,
    isViolatingDailyLoss,
    isViolatingMaxDrawdown,
  };

  // For challenge accounts, add profit target
  if (account.accountType === 'challenge') {
    const challengeAccount = account as ChallengeAccount;
    const profitTargetDollars = (initialBalance * challengeAccount.profitTarget) / 100;
    const profitProgress = totalPnL >= 0 ? totalPnL : 0;
    
    metrics.profitTarget = profitTargetDollars;
    metrics.profitProgress = profitProgress;
  }

  return metrics;
}

/**
 * Update account's tracking fields based on trades
 */
export function getUpdatedAccountWithMetrics(
  account: TradingAccount,
  trades: Trade[]
): TradingAccount {
  const accountTrades = trades.filter(t => t.accountId === account.id);
  const totalPnL = calculateTotalPnL(accountTrades);
  const startingBalance = account.balance;
  const currentBalance = startingBalance + totalPnL;

  if (account.accountType === 'personal') {
    return {
      ...account,
      currentBalance,
    } as PersonalAccount;
  }

  // For funded and challenge accounts
  const fundedOrChallengeAccount = account as FundedAccount | ChallengeAccount;
  const initialBalance = fundedOrChallengeAccount.initialBalance || startingBalance;
  
  // Check if we need to reset daily loss
  const lastResetTime = getLastDailyResetTime();
  const currentResetDate = fundedOrChallengeAccount.dailyLossResetDate || account.createdAt;
  const shouldReset = isAfter(lastResetTime, parseISO(currentResetDate));
  
  const dailyLossResetDate = shouldReset ? lastResetTime.toISOString() : currentResetDate;
  const dailyLoss = calculateDailyLoss(accountTrades, dailyLossResetDate);

  if (account.accountType === 'funded') {
    return {
      ...account,
      initialBalance,
      currentBalance,
      dailyLoss,
      dailyLossResetDate,
    } as FundedAccount;
  }

  // Challenge account
  return {
    ...account,
    initialBalance,
    currentBalance,
    dailyLoss,
    dailyLossResetDate,
  } as ChallengeAccount;
}
