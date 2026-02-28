// ============================================
// SESSION & DAY ANALYTICS COMPONENT
// ============================================

'use client';

import { useMemo } from 'react';
import { Trade, Session } from '@/types';
import { format, parseISO } from 'date-fns';
import {
  Clock,
  Calendar,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Trophy,
  Target,
  Activity,
} from 'lucide-react';

interface SessionDayAnalyticsProps {
  trades: Trade[];
}

interface SessionStats {
  session: Session;
  totalTrades: number;
  wins: number;
  losses: number;
  winRate: number;
  pnl: number;
  avgPnl: number;
  bestTrade: number;
  worstTrade: number;
}

interface DayStats {
  day: string;
  dayFull: string;
  totalTrades: number;
  wins: number;
  losses: number;
  winRate: number;
  pnl: number;
  avgPnl: number;
}

export function SessionDayAnalytics({ trades }: SessionDayAnalyticsProps) {
  // Session statistics
  const sessionStats = useMemo<SessionStats[]>(() => {
    const sessions: Session[] = ['Asia', 'London', 'New York'];

    return sessions.map((session) => {
      const sessionTrades = trades.filter((t) => t.session === session);
      const wins = sessionTrades.filter((t) => t.pnl > 0);
      const losses = sessionTrades.filter((t) => t.pnl < 0);
      const pnl = sessionTrades.reduce((sum, t) => sum + t.pnl, 0);
      const pnls = sessionTrades.map((t) => t.pnl);

      return {
        session,
        totalTrades: sessionTrades.length,
        wins: wins.length,
        losses: losses.length,
        winRate: sessionTrades.length > 0 ? (wins.length / sessionTrades.length) * 100 : 0,
        pnl,
        avgPnl: sessionTrades.length > 0 ? pnl / sessionTrades.length : 0,
        bestTrade: pnls.length > 0 ? Math.max(...pnls) : 0,
        worstTrade: pnls.length > 0 ? Math.min(...pnls) : 0,
      };
    });
  }, [trades]);

  // Day of week statistics
  const dayStats = useMemo<DayStats[]>(() => {
    const daysOfWeek = [
      { short: 'Mon', full: 'Monday' },
      { short: 'Tue', full: 'Tuesday' },
      { short: 'Wed', full: 'Wednesday' },
      { short: 'Thu', full: 'Thursday' },
      { short: 'Fri', full: 'Friday' },
    ];
    const dayIndices: Record<string, number> = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4 };

    const stats = daysOfWeek.map((d) => ({
      day: d.short,
      dayFull: d.full,
      totalTrades: 0,
      wins: 0,
      losses: 0,
      winRate: 0,
      pnl: 0,
      avgPnl: 0,
    }));

    for (const trade of trades) {
      const dayAbbr = format(parseISO(trade.tradeDate), 'EEE');
      const idx = dayIndices[dayAbbr];
      if (idx !== undefined) {
        stats[idx].totalTrades++;
        stats[idx].pnl += trade.pnl;
        if (trade.pnl > 0) stats[idx].wins++;
        if (trade.pnl < 0) stats[idx].losses++;
      }
    }

    return stats.map((d) => ({
      ...d,
      winRate: d.totalTrades > 0 ? (d.wins / d.totalTrades) * 100 : 0,
      avgPnl: d.totalTrades > 0 ? d.pnl / d.totalTrades : 0,
    }));
  }, [trades]);

  // Most traded session
  const bestSession = useMemo(() => {
    return [...sessionStats].sort((a, b) => b.totalTrades - a.totalTrades)[0];
  }, [sessionStats]);

  // Most traded day
  const mostTradedDay = useMemo(() => {
    return [...dayStats].sort((a, b) => b.totalTrades - a.totalTrades)[0];
  }, [dayStats]);

  // Most profitable session
  const mostProfitableSession = useMemo(() => {
    return [...sessionStats].sort((a, b) => b.pnl - a.pnl)[0];
  }, [sessionStats]);

  // Most profitable day
  const mostProfitableDay = useMemo(() => {
    return [...dayStats].sort((a, b) => b.pnl - a.pnl)[0];
  }, [dayStats]);

  const maxSessionTrades = Math.max(...sessionStats.map((s) => s.totalTrades), 1);
  const maxDayTrades = Math.max(...dayStats.map((d) => d.totalTrades), 1);

  const formatPnL = (pnl: number) => {
    const prefix = pnl > 0 ? '+' : '';
    return `${prefix}$${pnl.toFixed(2)}`;
  };

  const sessionColors: Record<string, { bg: string; text: string; border: string; bar: string }> = {
    'Asia': { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20', bar: 'bg-amber-500' },
    'London': { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20', bar: 'bg-blue-500' },
    'New York': { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/20', bar: 'bg-purple-500' },
  };

  if (trades.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* Summary Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {/* Most Traded Session */}
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-xl p-3">
          <div className="flex items-center gap-1.5 mb-1">
            <Clock size={14} className="text-blue-400" />
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Top Session</span>
          </div>
          <p className="text-sm font-bold text-white">{bestSession?.session || '-'}</p>
          <p className="text-xs text-slate-400">{bestSession?.totalTrades || 0} trades</p>
        </div>

        {/* Most Traded Day */}
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-xl p-3">
          <div className="flex items-center gap-1.5 mb-1">
            <Calendar size={14} className="text-emerald-400" />
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Top Day</span>
          </div>
          <p className="text-sm font-bold text-white">{mostTradedDay?.dayFull || '-'}</p>
          <p className="text-xs text-slate-400">{mostTradedDay?.totalTrades || 0} trades</p>
        </div>

        {/* Best Session PnL */}
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-xl p-3">
          <div className="flex items-center gap-1.5 mb-1">
            <Trophy size={14} className="text-amber-400" />
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Best Session</span>
          </div>
          <p className="text-sm font-bold text-white">{mostProfitableSession?.session || '-'}</p>
          <p className={`text-xs font-medium ${(mostProfitableSession?.pnl || 0) >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {formatPnL(mostProfitableSession?.pnl || 0)}
          </p>
        </div>

        {/* Best Day PnL */}
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-xl p-3">
          <div className="flex items-center gap-1.5 mb-1">
            <Target size={14} className="text-purple-400" />
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Best Day</span>
          </div>
          <p className="text-sm font-bold text-white">{mostProfitableDay?.dayFull || '-'}</p>
          <p className={`text-xs font-medium ${(mostProfitableDay?.pnl || 0) >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {formatPnL(mostProfitableDay?.pnl || 0)}
          </p>
        </div>
      </div>

      {/* Session Breakdown */}
      <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-4">
          <Activity size={16} className="text-blue-400" />
          <h3 className="text-sm font-bold text-white">Session Breakdown</h3>
        </div>

        <div className="space-y-3">
          {sessionStats.map((session) => {
            const colors = sessionColors[session.session] || sessionColors['Asia'];
            const barWidth = session.totalTrades > 0 ? (session.totalTrades / maxSessionTrades) * 100 : 0;

            return (
              <div key={session.session} className={`rounded-lg border p-3 ${colors.bg} ${colors.border}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-bold ${colors.text}`}>{session.session}</span>
                    <span className="text-xs text-slate-400">{session.totalTrades} trades</span>
                  </div>
                  <span className={`text-sm font-bold ${session.pnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {formatPnL(session.pnl)}
                  </span>
                </div>

                {/* Trade count bar */}
                <div className="h-1.5 bg-slate-800/50 rounded-full mb-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${colors.bar} transition-all duration-500`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>

                {/* Stats row */}
                <div className="flex items-center gap-4 text-xs">
                  <span className="text-slate-400">
                    WR: <span className={`font-medium ${session.winRate >= 50 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {session.winRate.toFixed(0)}%
                    </span>
                  </span>
                  <span className="text-slate-400">
                    W/L: <span className="text-emerald-400 font-medium">{session.wins}</span>
                    <span className="text-slate-500">/</span>
                    <span className="text-red-400 font-medium">{session.losses}</span>
                  </span>
                  <span className="text-slate-400">
                    Avg: <span className={`font-medium ${session.avgPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {formatPnL(session.avgPnl)}
                    </span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Day of Week Breakdown */}
      <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-4">
          <Calendar size={16} className="text-emerald-400" />
          <h3 className="text-sm font-bold text-white">Day of Week</h3>
        </div>

        <div className="grid grid-cols-5 gap-2">
          {dayStats.map((day) => {
            const barHeight = day.totalTrades > 0 ? (day.totalTrades / maxDayTrades) * 100 : 0;
            const isMostTraded = day.day === mostTradedDay?.day;

            return (
              <div key={day.day} className={`text-center rounded-lg p-2 border transition-all ${
                isMostTraded 
                  ? 'bg-emerald-500/10 border-emerald-500/20' 
                  : 'bg-slate-800/30 border-slate-700/30'
              }`}>
                {/* Bar chart */}
                <div className="h-16 flex items-end justify-center mb-2">
                  <div
                    className={`w-6 rounded-t transition-all duration-500 ${
                      day.pnl >= 0 ? 'bg-emerald-500/60' : 'bg-red-500/60'
                    }`}
                    style={{ height: `${Math.max(barHeight, 4)}%` }}
                  />
                </div>

                {/* Day label */}
                <p className={`text-xs font-bold mb-0.5 ${isMostTraded ? 'text-emerald-400' : 'text-white'}`}>
                  {day.day}
                </p>

                {/* Trade count */}
                <p className="text-[10px] text-slate-400">{day.totalTrades} trades</p>

                {/* PnL */}
                <p className={`text-[10px] font-medium ${
                  day.pnl > 0 ? 'text-emerald-400' : day.pnl < 0 ? 'text-red-400' : 'text-slate-500'
                }`}>
                  {day.totalTrades > 0 ? formatPnL(day.pnl) : '-'}
                </p>

                {/* Win rate */}
                <p className={`text-[10px] ${
                  day.winRate >= 50 ? 'text-emerald-400/70' : day.totalTrades > 0 ? 'text-red-400/70' : 'text-slate-600'
                }`}>
                  {day.totalTrades > 0 ? `${day.winRate.toFixed(0)}%` : '-'}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
