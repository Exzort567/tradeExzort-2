// ============================================
// TRADING JOURNAL TYPE DEFINITIONS
// ============================================

// Asset types available for trading
export type AssetType = 'Indices' | 'Commodities' | 'Forex' | 'Crypto';

// Trading sessions based on market hours
export type Session = 'Asia' | 'London' | 'New York';

// Trade object stored in IndexedDB
export interface Trade {
  id: string;
  userId: string;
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
