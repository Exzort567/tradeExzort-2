// ============================================
// TRADING JOURNAL TYPE DEFINITIONS
// ============================================

// Asset types available for trading
export type AssetType = 'Indices' | 'Commodities' | 'Forex' | 'Crypto';

// Trading sessions based on market hours
export type Session = 'Asia' | 'London' | 'New York';

// Trade direction
export type TradeDirection = 'Long' | 'Short';

// ============================================
// ACCOUNT TYPES
// ============================================

// Account types available
export type AccountType = 'challenge' | 'funded' | 'personal' | 'backtest';

// Account lifecycle status
export type AccountStatus = 'active' | 'passed' | 'breached';

// Base account interface
export interface BaseAccount {
  id: string;
  userId: string;
  name: string;
  accountType: AccountType;
  status: AccountStatus; // active, passed, or breached
  balance: number;
  createdAt: string;
  updatedAt: string;
  closedAt?: string; // ISO date when account was closed
  closureReason?: string; // Why the account was closed
  lessonsLearned?: string; // Free-text post-mortem notes
}

// Challenge Account - prop firm challenge
export interface ChallengeAccount extends BaseAccount {
  accountType: 'challenge';
  propFirmName: string;
  maxDailyDrawdown: number; // percentage
  maxDrawdown: number; // percentage
  profitTarget: number; // percentage
  consistency?: number; // percentage (optional rule)
  initialBalance: number; // starting balance for tracking
  currentBalance: number; // real-time balance based on trades
  dailyLoss: number; // current daily loss amount
  dailyLossResetDate: string; // ISO date string for last reset at 5am Philippine time
}

// Funded Account - prop firm funded
export interface FundedAccount extends BaseAccount {
  accountType: 'funded';
  propFirmName: string;
  maxDailyDrawdown: number; // percentage
  maxDrawdown: number; // percentage
  consistency?: number; // percentage (optional rule)
  initialBalance: number; // starting balance for tracking
  currentBalance: number; // real-time balance based on trades
  dailyLoss: number; // current daily loss amount
  dailyLossResetDate: string; // ISO date string for last reset at 5am Philippine time
}

// Personal/Live Account
export interface PersonalAccount extends BaseAccount {
  accountType: 'personal';
  currentBalance: number; // real-time balance based on trades
}

// Backtest Account - paper trading / strategy testing
export interface BacktestAccount extends BaseAccount {
  accountType: 'backtest';
  currentBalance: number; // real-time balance based on trades
}

// Union type for all account types
export type TradingAccount = ChallengeAccount | FundedAccount | PersonalAccount | BacktestAccount;

// Form data for creating/updating accounts
export interface AccountFormData {
  name: string;
  accountType: AccountType;
  balance: number;
  propFirmName?: string;
  maxDailyDrawdown?: number;
  maxDrawdown?: number;
  profitTarget?: number;
  consistency?: number;
}

// ============================================
// TRADE TYPES
// ============================================

// Trading emotions that can be tracked
export type TradingEmotion = 
  | 'Confident'
  | 'Fearful'
  | 'Greedy'
  | 'Disciplined'
  | 'Anxious'
  | 'Excited'
  | 'Frustrated'
  | 'Patient'
  | 'Impatient'
  | 'Impulsive'
  | 'Calm'
  | 'Angry'
  | 'Hopeful'
  | 'Overconfident'
  | 'Doubtful'
  | 'Revenge-seeking'
  | 'Focused'
  | 'Stressed';

// Trade object stored in IndexedDB
export interface Trade {
  id: string;
  userId: string;
  accountId: string; // Reference to trading account
  symbol: string;
  assetType: AssetType;
  session: Session;
  direction?: TradeDirection; // Long or Short
  riskAmount?: number; // Dollar amount risked on this trade
  pnl: number;
  screenshot?: string; // Base64 encoded image (deprecated)
  screenshots?: string[]; // Array of base64 encoded images (max 5)
  confluences?: string[]; // Array of confluence factors
  tags?: string[]; // Array of custom tags (e.g., "BE", "Hit Trail Stop", "Revenge trading")
  emotions?: TradingEmotion[]; // Array of emotions during the trade
  comment?: string;
  tradeDate: string; // ISO date string
  createdAt: string;
  updatedAt: string;
}

// Form data for creating/updating trades
export interface TradeFormData {
  accountId: string;
  symbol: string;
  assetType: AssetType;
  session: Session;
  direction?: TradeDirection;
  riskAmount?: number;
  pnl: number;
  screenshot?: string;
  screenshots?: string[];
  confluences?: string[];
  tags?: string[];
  emotions?: TradingEmotion[];
  comment?: string;
  tradeDate: string;
}

// Dashboard statistics
export interface DashboardStats {
  winRate: number;
  totalTrades: number;
  netPnL: number;
  averageWin: number;
  averageLoss: number;
  riskRewardRatio: number;
  bestTrade: Trade | null;
  worstTrade: Trade | null;
  // New advanced metrics
  profitFactor: number;
  expectancy: number;
  maxConsecutiveWins: number;
  maxConsecutiveLosses: number;
  currentStreak: { type: 'win' | 'loss' | 'none'; count: number };
  averagePnlPerTrade: number;
  totalTradingDays: number;
  winCount: number;
  lossCount: number;
  breakevenCount: number;
  grossProfit: number;
  grossLoss: number;
  largestWin: number;
  largestLoss: number;
}

// Day of week performance data
export interface DayOfWeekData {
  day: string;
  pnl: number;
  trades: number;
  winRate: number;
}

// PnL distribution histogram data
export interface PnLDistributionData {
  range: string;
  count: number;
  isPositive: boolean;
}

// Cumulative win rate over time
export interface CumulativeWinRateData {
  trade: number;
  winRate: number;
}

// Emotion performance data
export interface EmotionPerformanceData {
  emotion: string;
  pnl: number;
  trades: number;
  winRate: number;
}

// Account metrics for dashboard
export interface AccountMetrics {
  currentBalance: number;
  startingBalance: number;
  totalPnL: number;
  dailyLoss: number;
  maxDailyLossLimit: number; // calculated from maxDailyDrawdown percentage
  maxDrawdownLimit: number; // calculated from maxDrawdown percentage  
  currentDrawdown: number; // current total drawdown
  profitTarget?: number; // calculated from percentage (challenge only)
  profitProgress?: number; // current profit vs target (challenge only)
  dailyLossPercentage: number;
  maxDrawdownPercentage: number;
  isViolatingDailyLoss: boolean;
  isViolatingMaxDrawdown: boolean;
  // Consistency metrics
  consistencyPercentage?: number; // (Best day ÷ Total profits) × 100
  bestDayProfit?: number; // Highest single day profit
  consistencyLimit?: number; // Max allowed consistency %
  isViolatingConsistency?: boolean; // True if consistency % exceeds limit
}

// Chart data types
export interface EquityCurvePoint {
  date: string;
  cumulativePnL: number;
}

export interface WinLossData {
  name: string;
  value: number;
  color: string;
}

export interface SessionPnLData {
  session: Session;
  pnl: number;
}

export interface AssetTypePnLData {
  assetType: AssetType;
  pnl: number;
}

export interface MonthlyPerformanceData {
  month: string;
  pnl: number;
}

// Calendar day data
export interface CalendarDay {
  date: string;
  pnl: number;
  trades: Trade[];
}

// ============================================
// DAILY PLAN TYPES
// ============================================

// A single plan item (bullet point)
export interface PlanItem {
  id: string;
  text: string;
  completed: boolean;
}

// Daily plan object stored in IndexedDB
export interface DailyPlan {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  items: PlanItem[];
  notes?: string; // Daily notes / comments
  allCompleted: boolean; // true only when ALL items are checked
  createdAt: string;
  updatedAt: string;
}

// Form data for creating/updating daily plans
export interface DailyPlanFormData {
  date: string;
  items: PlanItem[];
  notes?: string;
}

// User from Supabase auth
export interface User {
  id: string;
  email: string;
}
