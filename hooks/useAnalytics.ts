// ============================================
// ANALYTICS CALCULATIONS HOOK
// ============================================

import { useMemo } from 'react';
import {
  Trade,
  DashboardStats,
  EquityCurvePoint,
  WinLossData,
  SessionPnLData,
  AssetTypePnLData,
  MonthlyPerformanceData,
  CalendarDay,
  Session,
  AssetType,
} from '@/types';
import { format, parseISO, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';

// ============================================
// DASHBOARD STATS CALCULATION
// ============================================

export function useAnalytics(trades: Trade[]) {
  // Calculate basic statistics
  const stats = useMemo<DashboardStats>(() => {
    if (trades.length === 0) {
      return {
        winRate: 0,
        totalTrades: 0,
        netPnL: 0,
        averageWin: 0,
        averageLoss: 0,
        riskRewardRatio: 0,
        bestTrade: null,
        worstTrade: null,
      };
    }

    const winningTrades = trades.filter((t) => t.pnl > 0);
    const losingTrades = trades.filter((t) => t.pnl < 0);
    
    const winRate = (winningTrades.length / trades.length) * 100;
    const netPnL = trades.reduce((sum, t) => sum + t.pnl, 0);
    
    const averageWin =
      winningTrades.length > 0
        ? winningTrades.reduce((sum, t) => sum + t.pnl, 0) / winningTrades.length
        : 0;
    
    const averageLoss =
      losingTrades.length > 0
        ? Math.abs(
            losingTrades.reduce((sum, t) => sum + t.pnl, 0) / losingTrades.length
          )
        : 0;
    
    const riskRewardRatio = averageLoss > 0 ? averageWin / averageLoss : 0;
    
    const sortedByPnL = [...trades].sort((a, b) => b.pnl - a.pnl);
    const bestTrade = sortedByPnL[0] || null;
    const worstTrade = sortedByPnL[sortedByPnL.length - 1] || null;

    return {
      winRate,
      totalTrades: trades.length,
      netPnL,
      averageWin,
      averageLoss,
      riskRewardRatio,
      bestTrade,
      worstTrade,
    };
  }, [trades]);

  // Calculate equity curve (cumulative PnL over time)
  const equityCurve = useMemo<EquityCurvePoint[]>(() => {
    if (trades.length === 0) return [];

    // Sort trades by date ascending
    const sortedTrades = [...trades].sort(
      (a, b) =>
        new Date(a.tradeDate).getTime() - new Date(b.tradeDate).getTime()
    );

    let cumulativePnL = 0;
    const curveData: EquityCurvePoint[] = [];

    // Group trades by date and calculate daily cumulative PnL
    const tradesByDate = new Map<string, number>();
    
    for (const trade of sortedTrades) {
      const dateKey = format(parseISO(trade.tradeDate), 'yyyy-MM-dd');
      const existing = tradesByDate.get(dateKey) || 0;
      tradesByDate.set(dateKey, existing + trade.pnl);
    }

    for (const [date, dailyPnL] of tradesByDate) {
      cumulativePnL += dailyPnL;
      curveData.push({
        date: format(parseISO(date), 'MMM dd'),
        cumulativePnL,
      });
    }

    return curveData;
  }, [trades]);

  // Calculate win/loss distribution
  const winLossDistribution = useMemo<WinLossData[]>(() => {
    const wins = trades.filter((t) => t.pnl > 0).length;
    const losses = trades.filter((t) => t.pnl < 0).length;
    const breakeven = trades.filter((t) => t.pnl === 0).length;

    return [
      { name: 'Wins', value: wins, color: '#22c55e' },
      { name: 'Losses', value: losses, color: '#ef4444' },
      { name: 'Breakeven', value: breakeven, color: '#94a3b8' },
    ];
  }, [trades]);

  // Calculate PnL by session
  const pnlBySession = useMemo<SessionPnLData[]>(() => {
    const sessions: Session[] = ['Asia', 'London', 'New York'];
    
    return sessions.map((session) => ({
      session,
      pnl: trades
        .filter((t) => t.session === session)
        .reduce((sum, t) => sum + t.pnl, 0),
    }));
  }, [trades]);

  // Calculate PnL by asset type
  const pnlByAssetType = useMemo<AssetTypePnLData[]>(() => {
    const assetTypes: AssetType[] = ['Indices', 'Commodities', 'Forex', 'Crypto'];
    
    return assetTypes.map((assetType) => ({
      assetType,
      pnl: trades
        .filter((t) => t.assetType === assetType)
        .reduce((sum, t) => sum + t.pnl, 0),
    }));
  }, [trades]);

  // Calculate monthly performance
  const monthlyPerformance = useMemo<MonthlyPerformanceData[]>(() => {
    if (trades.length === 0) return [];

    const monthlyData = new Map<string, number>();

    for (const trade of trades) {
      const monthKey = format(parseISO(trade.tradeDate), 'MMM yyyy');
      const existing = monthlyData.get(monthKey) || 0;
      monthlyData.set(monthKey, existing + trade.pnl);
    }

    // Convert to array and sort by date
    const entries = Array.from(monthlyData.entries()).map(([month, pnl]) => ({
      month,
      pnl,
    }));

    // Sort chronologically
    return entries.sort((a, b) => {
      const dateA = new Date(a.month);
      const dateB = new Date(b.month);
      return dateA.getTime() - dateB.getTime();
    });
  }, [trades]);

  return {
    stats,
    equityCurve,
    winLossDistribution,
    pnlBySession,
    pnlByAssetType,
    monthlyPerformance,
  };
}

// ============================================
// CALENDAR DATA CALCULATION
// ============================================

export function useCalendarData(trades: Trade[], year: number, month: number) {
  const calendarDays = useMemo<CalendarDay[]>(() => {
    const start = startOfMonth(new Date(year, month));
    const end = endOfMonth(new Date(year, month));
    const days = eachDayOfInterval({ start, end });

    return days.map((day) => {
      const dateStr = format(day, 'yyyy-MM-dd');
      // Compare dates as strings to avoid timezone issues
      const dayTrades = trades.filter((t) => {
        const tradeDate = t.tradeDate.split('T')[0]; // Extract date part only
        return tradeDate === dateStr;
      });
      const pnl = dayTrades.reduce((sum, t) => sum + t.pnl, 0);

      return {
        date: dateStr,
        pnl,
        trades: dayTrades,
      };
    });
  }, [trades, year, month]);

  const monthlyTotal = useMemo(() => {
    return calendarDays.reduce((sum, day) => sum + day.pnl, 0);
  }, [calendarDays]);

  const tradingDays = useMemo(() => {
    return calendarDays.filter((day) => day.trades.length > 0).length;
  }, [calendarDays]);

  const profitableDays = useMemo(() => {
    return calendarDays.filter((day) => day.pnl > 0).length;
  }, [calendarDays]);

  return {
    calendarDays,
    monthlyTotal,
    tradingDays,
    profitableDays,
  };
}
