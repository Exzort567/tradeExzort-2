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
  DayOfWeekData,
  PnLDistributionData,
  CumulativeWinRateData,
  EmotionPerformanceData,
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
        profitFactor: 0,
        expectancy: 0,
        maxConsecutiveWins: 0,
        maxConsecutiveLosses: 0,
        currentStreak: { type: 'none', count: 0 },
        averagePnlPerTrade: 0,
        totalTradingDays: 0,
        winCount: 0,
        lossCount: 0,
        breakevenCount: 0,
        grossProfit: 0,
        grossLoss: 0,
        largestWin: 0,
        largestLoss: 0,
      };
    }

    const winningTrades = trades.filter((t) => t.pnl > 0);
    const losingTrades = trades.filter((t) => t.pnl < 0);
    const breakevenTrades = trades.filter((t) => t.pnl === 0);
    
    const winRate = (winningTrades.length / trades.length) * 100;
    const netPnL = trades.reduce((sum, t) => sum + t.pnl, 0);
    
    const grossProfit = winningTrades.reduce((sum, t) => sum + t.pnl, 0);
    const grossLoss = Math.abs(losingTrades.reduce((sum, t) => sum + t.pnl, 0));
    
    const averageWin =
      winningTrades.length > 0
        ? grossProfit / winningTrades.length
        : 0;
    
    const averageLoss =
      losingTrades.length > 0
        ? grossLoss / losingTrades.length
        : 0;
    
    const riskRewardRatio = averageLoss > 0 ? averageWin / averageLoss : 0;
    
    const sortedByPnL = [...trades].sort((a, b) => b.pnl - a.pnl);
    const bestTrade = sortedByPnL[0] || null;
    const worstTrade = sortedByPnL[sortedByPnL.length - 1] || null;

    // Profit Factor
    const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : grossProfit > 0 ? Infinity : 0;
    
    // Expectancy
    const winProb = winningTrades.length / trades.length;
    const lossProb = losingTrades.length / trades.length;
    const expectancy = (winProb * averageWin) - (lossProb * averageLoss);
    
    // Average PnL per trade
    const averagePnlPerTrade = netPnL / trades.length;

    // Consecutive wins/losses and current streak
    const sortedByDate = [...trades].sort(
      (a, b) => new Date(a.tradeDate).getTime() - new Date(b.tradeDate).getTime()
    );
    
    let maxConsecutiveWins = 0;
    let maxConsecutiveLosses = 0;
    let currentWinStreak = 0;
    let currentLossStreak = 0;
    
    for (const trade of sortedByDate) {
      if (trade.pnl > 0) {
        currentWinStreak++;
        currentLossStreak = 0;
        if (currentWinStreak > maxConsecutiveWins) maxConsecutiveWins = currentWinStreak;
      } else if (trade.pnl < 0) {
        currentLossStreak++;
        currentWinStreak = 0;
        if (currentLossStreak > maxConsecutiveLosses) maxConsecutiveLosses = currentLossStreak;
      } else {
        currentWinStreak = 0;
        currentLossStreak = 0;
      }
    }
    
    const currentStreak: { type: 'win' | 'loss' | 'none'; count: number } = 
      currentWinStreak > 0 
        ? { type: 'win', count: currentWinStreak }
        : currentLossStreak > 0 
        ? { type: 'loss', count: currentLossStreak }
        : { type: 'none', count: 0 };

    // Total Trading Days
    const tradingDaysSet = new Set(trades.map((t) => t.tradeDate.split('T')[0]));
    const totalTradingDays = tradingDaysSet.size;

    return {
      winRate,
      totalTrades: trades.length,
      netPnL,
      averageWin,
      averageLoss,
      riskRewardRatio,
      bestTrade,
      worstTrade,
      profitFactor,
      expectancy,
      maxConsecutiveWins,
      maxConsecutiveLosses,
      currentStreak,
      averagePnlPerTrade,
      totalTradingDays,
      winCount: winningTrades.length,
      lossCount: losingTrades.length,
      breakevenCount: breakevenTrades.length,
      grossProfit,
      grossLoss,
      largestWin: bestTrade?.pnl || 0,
      largestLoss: worstTrade ? Math.abs(worstTrade.pnl) : 0,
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

  // Calculate day of week performance
  const dayOfWeekPerformance = useMemo<DayOfWeekData[]>(() => {
    const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const dayIndices: Record<string, number> = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };
    
    const dayStats = daysOfWeek.map((day) => ({ day, pnl: 0, trades: 0, wins: 0 }));
    
    for (const trade of trades) {
      const dayAbbr = format(parseISO(trade.tradeDate), 'EEE');
      const idx = dayIndices[dayAbbr];
      if (idx !== undefined) {
        dayStats[idx].pnl += trade.pnl;
        dayStats[idx].trades++;
        if (trade.pnl > 0) dayStats[idx].wins++;
      }
    }
    
    return dayStats.map((d) => ({
      day: d.day.slice(0, 3),
      pnl: d.pnl,
      trades: d.trades,
      winRate: d.trades > 0 ? (d.wins / d.trades) * 100 : 0,
    }));
  }, [trades]);

  // Calculate PnL distribution histogram
  const pnlDistribution = useMemo<PnLDistributionData[]>(() => {
    if (trades.length === 0) return [];
    
    const pnls = trades.map((t) => t.pnl);
    const min = Math.min(...pnls);
    const max = Math.max(...pnls);
    
    // Create ~8-10 bins
    const range = max - min;
    if (range === 0) return [{ range: '$0', count: trades.length, isPositive: true }];
    
    const binCount = Math.min(10, Math.max(5, Math.ceil(trades.length / 3)));
    const binSize = range / binCount;
    
    const bins: PnLDistributionData[] = [];
    for (let i = 0; i < binCount; i++) {
      const binStart = min + i * binSize;
      const binEnd = binStart + binSize;
      const count = pnls.filter((p) => {
        if (i === binCount - 1) return p >= binStart && p <= binEnd;
        return p >= binStart && p < binEnd;
      }).length;
      
      const midPoint = (binStart + binEnd) / 2;
      const label = midPoint >= 0 
        ? '+$' + Math.abs(midPoint).toFixed(0)
        : '-$' + Math.abs(midPoint).toFixed(0);
      
      bins.push({
        range: label,
        count,
        isPositive: midPoint >= 0,
      });
    }
    
    return bins;
  }, [trades]);

  // Calculate cumulative win rate over trades
  const cumulativeWinRate = useMemo<CumulativeWinRateData[]>(() => {
    if (trades.length === 0) return [];
    
    const sortedTrades = [...trades].sort(
      (a, b) => new Date(a.tradeDate).getTime() - new Date(b.tradeDate).getTime()
    );
    
    let wins = 0;
    const data: CumulativeWinRateData[] = [];
    
    // Sample every nth trade to keep chart manageable
    const step = Math.max(1, Math.floor(sortedTrades.length / 50));
    
    for (let i = 0; i < sortedTrades.length; i++) {
      if (sortedTrades[i].pnl > 0) wins++;
      if (i % step === 0 || i === sortedTrades.length - 1) {
        data.push({
          trade: i + 1,
          winRate: parseFloat(((wins / (i + 1)) * 100).toFixed(1)),
        });
      }
    }
    
    return data;
  }, [trades]);

  // Calculate emotion performance
  const emotionPerformance = useMemo<EmotionPerformanceData[]>(() => {
    if (trades.length === 0) return [];
    
    const emotionMap = new Map<string, { pnl: number; trades: number; wins: number }>();
    
    for (const trade of trades) {
      if (trade.emotions && trade.emotions.length > 0) {
        for (const emotion of trade.emotions) {
          const existing = emotionMap.get(emotion) || { pnl: 0, trades: 0, wins: 0 };
          existing.pnl += trade.pnl;
          existing.trades++;
          if (trade.pnl > 0) existing.wins++;
          emotionMap.set(emotion, existing);
        }
      }
    }
    
    return Array.from(emotionMap.entries())
      .map(([emotion, data]) => ({
        emotion,
        pnl: data.pnl,
        trades: data.trades,
        winRate: data.trades > 0 ? parseFloat(((data.wins / data.trades) * 100).toFixed(1)) : 0,
      }))
      .sort((a, b) => b.trades - a.trades)
      .slice(0, 8); // Top 8 most used emotions
  }, [trades]);

  return {
    stats,
    equityCurve,
    winLossDistribution,
    pnlBySession,
    pnlByAssetType,
    monthlyPerformance,
    dayOfWeekPerformance,
    pnlDistribution,
    cumulativeWinRate,
    emotionPerformance,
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
