// ============================================
// TRADING JOURNAL TYPE DEFINITIONS
// ============================================

// Asset types available for trading
export type AssetType = 'Indices' | 'Commodities' | 'Forex' | 'Crypto';

// Trading sessions based on market hours
export type Session = 'Asia' | 'London' | 'New York';

// ============================================
// ACCOUNT TYPES
// ============================================

// Account types available
export type AccountType = 'challenge' | 'funded' | 'personal';

// Base account interface
export interface BaseAccount {
  id: string;
  userId: string;
  name: string;
  accountType: AccountType;
  balance: number;
  createdAt: string;
  updatedAt: string;
}

// Challenge Account - prop firm challenge
export interface ChallengeAccount extends BaseAccount {
  accountType: 'challenge';
  propFirmName: string;
  maxDailyDrawdown: number; // percentage
  maxDrawdown: number; // percentage
  profitTarget: number; // percentage
  consistency?: number; // percentage (optional rule)
}

// Funded Account - prop firm funded
export interface FundedAccount extends BaseAccount {
  accountType: 'funded';
  propFirmName: string;
  maxDailyDrawdown: number; // percentage
  maxDrawdown: number; // percentage
  consistency?: number; // percentage (optional rule)
}

// Personal/Live Account
export interface PersonalAccount extends BaseAccount {
  accountType: 'personal';
}

// Union type for all account types
export type TradingAccount = ChallengeAccount | FundedAccount | PersonalAccount;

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

// Trade object stored in IndexedDB
export interface Trade {
  id: string;
  userId: string;
  accountId: string; // Reference to trading account
  symbol: string;
  assetType: AssetType;
  session: Session;
  pnl: number;
  screenshot?: string; // Base64 encoded image (deprecated)
  screenshots?: string[]; // Array of base64 encoded images (max 5)
  confluences?: string[]; // Array of confluence factors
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
  pnl: number;
  screenshot?: string;
  screenshots?: string[];
  confluences?: string[];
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

// User from Supabase auth
export interface User {
  id: string;
  email: string;
}
