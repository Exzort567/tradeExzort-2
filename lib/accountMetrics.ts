// ============================================
// ACCOUNT METRICS CALCULATION UTILITIES
// ============================================

import { Trade, TradingAccount, ChallengeAccount, FundedAccount, PersonalAccount, BacktestAccount, AccountMetrics } from '@/types';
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
 * Get debug info about daily reset time (for troubleshooting)
 */
export function getResetTimeDebugInfo(): {
  currentTime: string;
  philippineTime: string;
  lastResetTime: string;
  nextResetTime: string;
} {
  const now = new Date();
  const philippineNow = toZonedTime(now, PHILIPPINE_TIMEZONE);
  const lastReset = getLastDailyResetTime();
  
  // Calculate next reset (5am tomorrow if after 5am today, or 5am today if before 5am)
  let nextReset = set(philippineNow, {
    hours: 5,
    minutes: 0,
    seconds: 0,
    milliseconds: 0,
  });
  if (philippineNow.getHours() >= 5) {
    nextReset = new Date(nextReset.getTime() + 24 * 60 * 60 * 1000);
  }
  
  return {
    currentTime: now.toISOString(),
    philippineTime: philippineNow.toISOString(),
    lastResetTime: lastReset.toISOString(),
    nextResetTime: fromZonedTime(nextReset, PHILIPPINE_TIMEZONE).toISOString(),
  };
}

/**
 * Calculate daily loss from trades since last reset
 * Compares trade dates in Philippine timezone to handle date-only trade entries
 */
export function calculateDailyLoss(trades: Trade[], lastResetDate: string): number {
  const resetTime = parseISO(lastResetDate);
  const resetInPhilippine = toZonedTime(resetTime, PHILIPPINE_TIMEZONE);
  const resetDate = startOfDay(resetInPhilippine);
  
  // Debug logging
  console.log('🔍 Daily Loss Calculation Debug:');
  console.log('Reset Time (UTC):', lastResetDate);
  console.log('Reset Date (PH):', resetDate.toISOString());
  console.log('Total Trades:', trades.length);
  
  const todayTrades = trades.filter(trade => {
    // Parse trade date and convert to Philippine timezone
    const tradeDateTime = parseISO(trade.tradeDate);
    const tradeInPhilippine = toZonedTime(tradeDateTime, PHILIPPINE_TIMEZONE);
    const tradeDateOnly = startOfDay(tradeInPhilippine);
    
    // Compare dates: trade date should be on or after reset date
    const isAfterReset = tradeDateOnly.getTime() >= resetDate.getTime();
    
    console.log(`${isAfterReset ? '✅' : '❌'} Trade ${trade.symbol}: ${trade.tradeDate} -> PH Date: ${tradeDateOnly.toISOString().split('T')[0]}, PnL: ${trade.pnl}`);
    
    return isAfterReset;
  });
  
  console.log('Trades after reset:', todayTrades.length);
  
  // Calculate net daily PnL (profits offset losses)
  const netDailyPnL = todayTrades.reduce((sum, t) => sum + t.pnl, 0);
  
  // Daily loss is the absolute value of net loss (0 if net positive)
  const dailyLoss = netDailyPnL < 0 ? Math.abs(netDailyPnL) : 0;
  
  console.log('Net Daily PnL:', netDailyPnL);
  console.log('Daily Loss Total:', dailyLoss);
  
  return dailyLoss;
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
 * Calculate consistency metrics
 * Consistency % = (Best day profit ÷ Total net profits) × 100
 * 
 * Returns:
 * - bestDayProfit: Highest single day profit
 * - consistencyPercentage: (Best day ÷ Total profits) × 100
 */
export function calculateConsistency(trades: Trade[]): {
  bestDayProfit: number;
  consistencyPercentage: number;
} {
  if (trades.length === 0) {
    return { bestDayProfit: 0, consistencyPercentage: 0 };
  }

  // Group trades by date and calculate daily PnL
  const dailyPnL = new Map<string, number>();
  
  trades.forEach(trade => {
    const tradeDate = startOfDay(parseISO(trade.tradeDate)).toISOString();
    const currentDayPnL = dailyPnL.get(tradeDate) || 0;
    dailyPnL.set(tradeDate, currentDayPnL + trade.pnl);
  });

  // Find best day (highest profit day)
  const dailyPnLValues = Array.from(dailyPnL.values());
  const bestDayProfit = Math.max(...dailyPnLValues, 0);

  // Calculate total net profits
  const totalPnL = trades.reduce((sum, t) => sum + t.pnl, 0);

  // Calculate consistency percentage
  // Only calculate if there are profits, otherwise consistency is 0
  let consistencyPercentage = 0;
  if (totalPnL > 0 && bestDayProfit > 0) {
    consistencyPercentage = (bestDayProfit / totalPnL) * 100;
  }

  return {
    bestDayProfit,
    consistencyPercentage,
  };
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

  if (account.accountType === 'personal' || account.accountType === 'backtest') {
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
  
  // Calculate daily loss using the last 5am Philippine time reset
  const lastResetTime = getLastDailyResetTime();
  const dailyLoss = calculateDailyLoss(accountTrades, lastResetTime.toISOString());
  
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

  // Calculate consistency metrics if account has consistency rule
  const consistencyRule = fundedOrChallengeAccount.consistency;
  let consistencyData: {
    consistencyPercentage?: number;
    bestDayProfit?: number;
    consistencyLimit?: number;
    isViolatingConsistency?: boolean;
  } = {};

  if (consistencyRule && consistencyRule > 0) {
    const { bestDayProfit, consistencyPercentage } = calculateConsistency(accountTrades);
    consistencyData = {
      bestDayProfit,
      consistencyPercentage,
      consistencyLimit: consistencyRule,
      isViolatingConsistency: consistencyPercentage > consistencyRule,
    };
  }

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
    ...consistencyData,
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

  if (account.accountType === 'backtest') {
    return {
      ...account,
      currentBalance,
    } as BacktestAccount;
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
