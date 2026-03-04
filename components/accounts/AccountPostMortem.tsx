// ============================================
// ACCOUNT POST-MORTEM SUMMARY COMPONENT
// ============================================
// Provides a comprehensive analysis of a closed (passed/breached) account
// showing what worked, what didn't, and lessons learned.

'use client';

import { useState, useMemo } from 'react';
import { TradingAccount, Trade, AccountStatus, TradingEmotion } from '@/types';
import {
  Trophy,
  Skull,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Target,
  Percent,
  Clock,
  Calendar,
  Flame,
  Brain,
  Tag,
  Layers,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Save,
  Edit3,
  Award,
  Zap,
  Activity,
  ArrowRight,
} from 'lucide-react';

interface AccountPostMortemProps {
  account: TradingAccount;
  trades: Trade[];
  onSaveLessons: (lessons: string) => Promise<void>;
}

interface ConfluenceStats {
  name: string;
  totalTrades: number;
  wins: number;
  losses: number;
  winRate: number;
  totalPnL: number;
  avgPnL: number;
}

interface EmotionStats {
  emotion: string;
  totalTrades: number;
  wins: number;
  losses: number;
  winRate: number;
  totalPnL: number;
}

interface TagStats {
  tag: string;
  totalTrades: number;
  wins: number;
  losses: number;
  winRate: number;
  totalPnL: number;
}

interface SessionStats {
  session: string;
  totalTrades: number;
  wins: number;
  losses: number;
  winRate: number;
  totalPnL: number;
  avgPnL: number;
}

interface AssetStats {
  asset: string;
  totalTrades: number;
  wins: number;
  losses: number;
  winRate: number;
  totalPnL: number;
  avgPnL: number;
}

interface DayStats {
  day: string;
  totalTrades: number;
  wins: number;
  losses: number;
  winRate: number;
  totalPnL: number;
}

export function AccountPostMortem({ account, trades, onSaveLessons }: AccountPostMortemProps) {
  const [lessonsText, setLessonsText] = useState(account.lessonsLearned || '');
  const [isEditingLessons, setIsEditingLessons] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Filter trades for this account
  const accountTrades = useMemo(
    () => trades.filter((t) => t.accountId === account.id).sort(
      (a, b) => new Date(a.tradeDate).getTime() - new Date(b.tradeDate).getTime()
    ),
    [trades, account.id]
  );

  // ============================================
  // CORE STATS
  // ============================================
  const coreStats = useMemo(() => {
    const total = accountTrades.length;
    if (total === 0) return null;

    const wins = accountTrades.filter((t) => t.pnl > 0);
    const losses = accountTrades.filter((t) => t.pnl < 0);
    const breakevens = accountTrades.filter((t) => t.pnl === 0);

    const grossProfit = wins.reduce((sum, t) => sum + t.pnl, 0);
    const grossLoss = Math.abs(losses.reduce((sum, t) => sum + t.pnl, 0));
    const netPnL = grossProfit - grossLoss;

    const avgWin = wins.length > 0 ? grossProfit / wins.length : 0;
    const avgLoss = losses.length > 0 ? grossLoss / losses.length : 0;
    const rr = avgLoss > 0 ? avgWin / avgLoss : 0;
    const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : grossProfit > 0 ? Infinity : 0;
    const expectancy = total > 0 ? netPnL / total : 0;

    const sortedByPnL = [...accountTrades].sort((a, b) => b.pnl - a.pnl);
    const bestTrade = sortedByPnL[0];
    const worstTrade = sortedByPnL[sortedByPnL.length - 1];

    // Streak analysis
    let maxWinStreak = 0, maxLossStreak = 0, currentWin = 0, currentLoss = 0;
    for (const t of accountTrades) {
      if (t.pnl > 0) { currentWin++; currentLoss = 0; maxWinStreak = Math.max(maxWinStreak, currentWin); }
      else if (t.pnl < 0) { currentLoss++; currentWin = 0; maxLossStreak = Math.max(maxLossStreak, currentLoss); }
      else { currentWin = 0; currentLoss = 0; }
    }

    const tradingDays = new Set(accountTrades.map((t) => t.tradeDate.split('T')[0])).size;

    // Duration
    const firstDate = new Date(accountTrades[0].tradeDate);
    const lastDate = new Date(accountTrades[accountTrades.length - 1].tradeDate);
    const durationDays = Math.ceil((lastDate.getTime() - firstDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    return {
      total,
      wins: wins.length,
      losses: losses.length,
      breakevens: breakevens.length,
      winRate: (wins.length / total) * 100,
      netPnL,
      grossProfit,
      grossLoss,
      avgWin,
      avgLoss,
      rr,
      profitFactor,
      expectancy,
      bestTrade,
      worstTrade,
      maxWinStreak,
      maxLossStreak,
      tradingDays,
      durationDays,
    };
  }, [accountTrades]);

  // ============================================
  // CONFLUENCE ANALYSIS
  // ============================================
  const confluenceStats = useMemo<ConfluenceStats[]>(() => {
    const map = new Map<string, { wins: number; losses: number; totalPnL: number }>();
    for (const t of accountTrades) {
      if (t.confluences) {
        for (const c of t.confluences) {
          const existing = map.get(c) || { wins: 0, losses: 0, totalPnL: 0 };
          existing.totalPnL += t.pnl;
          if (t.pnl > 0) existing.wins++;
          else if (t.pnl < 0) existing.losses++;
          map.set(c, existing);
        }
      }
    }
    return Array.from(map.entries())
      .map(([name, data]) => ({
        name,
        totalTrades: data.wins + data.losses,
        wins: data.wins,
        losses: data.losses,
        winRate: data.wins + data.losses > 0 ? (data.wins / (data.wins + data.losses)) * 100 : 0,
        totalPnL: data.totalPnL,
        avgPnL: data.wins + data.losses > 0 ? data.totalPnL / (data.wins + data.losses) : 0,
      }))
      .sort((a, b) => b.totalTrades - a.totalTrades);
  }, [accountTrades]);

  // ============================================
  // EMOTION ANALYSIS
  // ============================================
  const emotionStats = useMemo<EmotionStats[]>(() => {
    const map = new Map<string, { wins: number; losses: number; totalPnL: number }>();
    for (const t of accountTrades) {
      if (t.emotions) {
        for (const e of t.emotions) {
          const existing = map.get(e) || { wins: 0, losses: 0, totalPnL: 0 };
          existing.totalPnL += t.pnl;
          if (t.pnl > 0) existing.wins++;
          else if (t.pnl < 0) existing.losses++;
          map.set(e, existing);
        }
      }
    }
    return Array.from(map.entries())
      .map(([emotion, data]) => ({
        emotion,
        totalTrades: data.wins + data.losses,
        wins: data.wins,
        losses: data.losses,
        winRate: data.wins + data.losses > 0 ? (data.wins / (data.wins + data.losses)) * 100 : 0,
        totalPnL: data.totalPnL,
      }))
      .sort((a, b) => b.totalTrades - a.totalTrades);
  }, [accountTrades]);

  // ============================================
  // TAG ANALYSIS
  // ============================================
  const tagStats = useMemo<TagStats[]>(() => {
    const map = new Map<string, { wins: number; losses: number; totalPnL: number }>();
    for (const t of accountTrades) {
      if (t.tags) {
        for (const tag of t.tags) {
          const existing = map.get(tag) || { wins: 0, losses: 0, totalPnL: 0 };
          existing.totalPnL += t.pnl;
          if (t.pnl > 0) existing.wins++;
          else if (t.pnl < 0) existing.losses++;
          map.set(tag, existing);
        }
      }
    }
    return Array.from(map.entries())
      .map(([tag, data]) => ({
        tag,
        totalTrades: data.wins + data.losses,
        wins: data.wins,
        losses: data.losses,
        winRate: data.wins + data.losses > 0 ? (data.wins / (data.wins + data.losses)) * 100 : 0,
        totalPnL: data.totalPnL,
      }))
      .sort((a, b) => b.totalTrades - a.totalTrades);
  }, [accountTrades]);

  // ============================================
  // SESSION ANALYSIS
  // ============================================
  const sessionStats = useMemo<SessionStats[]>(() => {
    const map = new Map<string, { wins: number; losses: number; totalPnL: number }>();
    for (const t of accountTrades) {
      const existing = map.get(t.session) || { wins: 0, losses: 0, totalPnL: 0 };
      existing.totalPnL += t.pnl;
      if (t.pnl > 0) existing.wins++;
      else if (t.pnl < 0) existing.losses++;
      map.set(t.session, existing);
    }
    return Array.from(map.entries())
      .map(([session, data]) => ({
        session,
        totalTrades: data.wins + data.losses,
        wins: data.wins,
        losses: data.losses,
        winRate: data.wins + data.losses > 0 ? (data.wins / (data.wins + data.losses)) * 100 : 0,
        totalPnL: data.totalPnL,
        avgPnL: data.wins + data.losses > 0 ? data.totalPnL / (data.wins + data.losses) : 0,
      }))
      .sort((a, b) => b.totalPnL - a.totalPnL);
  }, [accountTrades]);

  // ============================================
  // ASSET TYPE ANALYSIS
  // ============================================
  const assetStats = useMemo<AssetStats[]>(() => {
    const map = new Map<string, { wins: number; losses: number; totalPnL: number }>();
    for (const t of accountTrades) {
      const existing = map.get(t.assetType) || { wins: 0, losses: 0, totalPnL: 0 };
      existing.totalPnL += t.pnl;
      if (t.pnl > 0) existing.wins++;
      else if (t.pnl < 0) existing.losses++;
      map.set(t.assetType, existing);
    }
    return Array.from(map.entries())
      .map(([asset, data]) => ({
        asset,
        totalTrades: data.wins + data.losses,
        wins: data.wins,
        losses: data.losses,
        winRate: data.wins + data.losses > 0 ? (data.wins / (data.wins + data.losses)) * 100 : 0,
        totalPnL: data.totalPnL,
        avgPnL: data.wins + data.losses > 0 ? data.totalPnL / (data.wins + data.losses) : 0,
      }))
      .sort((a, b) => b.totalPnL - a.totalPnL);
  }, [accountTrades]);

  // ============================================
  // SYMBOL ANALYSIS
  // ============================================
  const symbolStats = useMemo(() => {
    const map = new Map<string, { wins: number; losses: number; totalPnL: number }>();
    for (const t of accountTrades) {
      const existing = map.get(t.symbol) || { wins: 0, losses: 0, totalPnL: 0 };
      existing.totalPnL += t.pnl;
      if (t.pnl > 0) existing.wins++;
      else if (t.pnl < 0) existing.losses++;
      map.set(t.symbol, existing);
    }
    return Array.from(map.entries())
      .map(([symbol, data]) => ({
        symbol,
        totalTrades: data.wins + data.losses,
        wins: data.wins,
        losses: data.losses,
        winRate: data.wins + data.losses > 0 ? (data.wins / (data.wins + data.losses)) * 100 : 0,
        totalPnL: data.totalPnL,
        avgPnL: data.wins + data.losses > 0 ? data.totalPnL / (data.wins + data.losses) : 0,
      }))
      .sort((a, b) => b.totalPnL - a.totalPnL);
  }, [accountTrades]);

  // ============================================
  // DAY OF WEEK ANALYSIS
  // ============================================
  const dayOfWeekStats = useMemo<DayStats[]>(() => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const map = new Map<number, { wins: number; losses: number; totalPnL: number }>();

    for (const t of accountTrades) {
      const dayIndex = new Date(t.tradeDate).getDay();
      const existing = map.get(dayIndex) || { wins: 0, losses: 0, totalPnL: 0 };
      existing.totalPnL += t.pnl;
      if (t.pnl > 0) existing.wins++;
      else if (t.pnl < 0) existing.losses++;
      map.set(dayIndex, existing);
    }

    return Array.from(map.entries())
      .map(([dayIndex, data]) => ({
        day: days[dayIndex],
        totalTrades: data.wins + data.losses,
        wins: data.wins,
        losses: data.losses,
        winRate: data.wins + data.losses > 0 ? (data.wins / (data.wins + data.losses)) * 100 : 0,
        totalPnL: data.totalPnL,
      }))
      .sort((a, b) => {
        const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        return dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day);
      });
  }, [accountTrades]);

  // ============================================
  // AUTO-GENERATED INSIGHTS
  // ============================================
  const insights = useMemo(() => {
    if (!coreStats) return [];
    const messages: { type: 'positive' | 'negative' | 'neutral'; text: string }[] = [];

    // Win rate insight
    if (coreStats.winRate >= 50) {
      messages.push({ type: 'positive', text: `Win rate of ${coreStats.winRate.toFixed(1)}% is above 50% — your entries are working.` });
    } else {
      messages.push({ type: 'negative', text: `Win rate of ${coreStats.winRate.toFixed(1)}% is below 50% — focus on better entries and confirmations.` });
    }

    // Risk:Reward
    if (coreStats.rr >= 1.5) {
      messages.push({ type: 'positive', text: `Risk:Reward of ${coreStats.rr.toFixed(2)} means your winners are significantly larger than losers.` });
    } else if (coreStats.rr < 1) {
      messages.push({ type: 'negative', text: `Risk:Reward of ${coreStats.rr.toFixed(2)} — your average loss is bigger than your average win. Tighten stops or hold winners longer.` });
    }

    // Profit Factor
    if (coreStats.profitFactor >= 1.5) {
      messages.push({ type: 'positive', text: `Profit Factor of ${coreStats.profitFactor === Infinity ? '∞' : coreStats.profitFactor.toFixed(2)} is solid.` });
    } else if (coreStats.profitFactor < 1) {
      messages.push({ type: 'negative', text: `Profit Factor below 1.0 — you're giving back more than you're making.` });
    }

    // Streak analysis
    if (coreStats.maxLossStreak >= 5) {
      messages.push({ type: 'negative', text: `Worst losing streak was ${coreStats.maxLossStreak} in a row. Consider stepping away after 3 consecutive losses.` });
    }

    // Best session
    if (sessionStats.length > 0) {
      const best = sessionStats[0];
      const worst = sessionStats[sessionStats.length - 1];
      if (best.totalPnL > 0) {
        messages.push({ type: 'positive', text: `${best.session} session was your best (${best.winRate.toFixed(0)}% WR, $${best.totalPnL.toFixed(0)} P&L).` });
      }
      if (worst.totalPnL < 0 && sessionStats.length > 1) {
        messages.push({ type: 'negative', text: `${worst.session} session drained $${Math.abs(worst.totalPnL).toFixed(0)} — consider avoiding or reducing size.` });
      }
    }

    // Emotion red flags
    const dangerousEmotions: TradingEmotion[] = ['Impulsive', 'Revenge-seeking', 'Overconfident', 'Greedy', 'Angry'];
    for (const es of emotionStats) {
      if (dangerousEmotions.includes(es.emotion as TradingEmotion) && es.totalTrades >= 3 && es.winRate < 40) {
        messages.push({
          type: 'negative',
          text: `Trades tagged "${es.emotion}" had only ${es.winRate.toFixed(0)}% win rate and lost $${Math.abs(es.totalPnL).toFixed(0)} total.`,
        });
      }
    }

    // Best confluence
    const profitableConfluences = confluenceStats.filter((c) => c.winRate >= 50 && c.totalTrades >= 3);
    if (profitableConfluences.length > 0) {
      const best = profitableConfluences.sort((a, b) => b.winRate - a.winRate)[0];
      messages.push({ type: 'positive', text: `"${best.name}" confluence had ${best.winRate.toFixed(0)}% win rate across ${best.totalTrades} trades — keep using it.` });
    }

    const unprofitableConfluences = confluenceStats.filter((c) => c.winRate < 40 && c.totalTrades >= 3);
    if (unprofitableConfluences.length > 0) {
      const worst = unprofitableConfluences.sort((a, b) => a.winRate - b.winRate)[0];
      messages.push({ type: 'negative', text: `"${worst.name}" confluence had only ${worst.winRate.toFixed(0)}% win rate — reevaluate this setup.` });
    }

    // Best symbol
    if (symbolStats.length > 0) {
      const bestSymbol = symbolStats[0];
      const worstSymbol = symbolStats[symbolStats.length - 1];
      if (bestSymbol.totalPnL > 0) {
        messages.push({ type: 'positive', text: `${bestSymbol.symbol} was your best instrument (+$${bestSymbol.totalPnL.toFixed(0)}).` });
      }
      if (worstSymbol.totalPnL < 0 && symbolStats.length > 1) {
        messages.push({ type: 'negative', text: `${worstSymbol.symbol} lost you $${Math.abs(worstSymbol.totalPnL).toFixed(0)} — consider dropping it.` });
      }
    }

    return messages;
  }, [coreStats, sessionStats, emotionStats, confluenceStats, symbolStats]);

  // ============================================
  // SAVE LESSONS
  // ============================================
  const handleSaveLessons = async () => {
    setIsSaving(true);
    await onSaveLessons(lessonsText);
    setIsSaving(false);
    setIsEditingLessons(false);
  };

  // ============================================
  // HELPERS
  // ============================================
  const formatCurrency = (amount: number) => {
    const prefix = amount >= 0 ? '+$' : '-$';
    return prefix + Math.abs(amount).toFixed(2);
  };

  const isPassed = account.status === 'passed';
  const statusColor = isPassed ? 'emerald' : 'red';
  const StatusIcon = isPassed ? Trophy : Skull;

  if (!coreStats || accountTrades.length === 0) {
    return (
      <div className="text-center py-12">
        <BarChart3 className="mx-auto text-slate-500 mb-4" size={48} />
        <p className="text-slate-400 text-lg">No trades found for this account.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-4">
      {/* ============================================ */}
      {/* HEADER BANNER */}
      {/* ============================================ */}
      <div className={`relative overflow-hidden rounded-xl border ${isPassed ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-red-500/30 bg-red-500/5'} p-5`}>
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-xl ${isPassed ? 'bg-emerald-500/20' : 'bg-red-500/20'} flex items-center justify-center`}>
            <StatusIcon className={isPassed ? 'text-emerald-400' : 'text-red-400'} size={28} />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-white">{account.name}</h2>
              <span className={`px-3 py-1 text-xs font-bold rounded-full ${isPassed ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                {isPassed ? 'PASSED' : 'BREACHED'}
              </span>
            </div>
            <p className="text-slate-400 text-sm mt-1">
              {coreStats.durationDays} days &middot; {coreStats.tradingDays} trading days &middot; {coreStats.total} trades
              {account.closedAt && <> &middot; Closed {new Date(account.closedAt).toLocaleDateString()}</>}
            </p>
          </div>
          <div className="text-right">
            <p className={`text-2xl font-bold ${coreStats.netPnL >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {formatCurrency(coreStats.netPnL)}
            </p>
            <p className="text-xs text-slate-400">Net P&L</p>
          </div>
        </div>
        {account.closureReason && (
          <p className="mt-3 text-sm text-slate-300 bg-slate-800/50 rounded-lg px-3 py-2">
            <span className="text-slate-500">Reason:</span> {account.closureReason}
          </p>
        )}
      </div>

      {/* ============================================ */}
      {/* CORE STATS GRID */}
      {/* ============================================ */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <MiniStatCard label="Win Rate" value={`${coreStats.winRate.toFixed(1)}%`} sub={`${coreStats.wins}W / ${coreStats.losses}L / ${coreStats.breakevens}BE`} color={coreStats.winRate >= 50 ? 'emerald' : 'red'} icon={<Percent size={16} />} />
        <MiniStatCard label="Profit Factor" value={coreStats.profitFactor === Infinity ? '∞' : coreStats.profitFactor.toFixed(2)} sub={`GP: $${coreStats.grossProfit.toFixed(0)} | GL: $${coreStats.grossLoss.toFixed(0)}`} color={coreStats.profitFactor >= 1 ? 'emerald' : 'red'} icon={<Activity size={16} />} />
        <MiniStatCard label="Risk:Reward" value={coreStats.rr.toFixed(2)} sub={`Avg W: $${coreStats.avgWin.toFixed(0)} | Avg L: $${coreStats.avgLoss.toFixed(0)}`} color={coreStats.rr >= 1 ? 'emerald' : 'red'} icon={<Target size={16} />} />
        <MiniStatCard label="Expectancy" value={`$${coreStats.expectancy.toFixed(2)}`} sub="Expected $ per trade" color={coreStats.expectancy >= 0 ? 'emerald' : 'red'} icon={<Zap size={16} />} />
        <MiniStatCard label="Best Trade" value={`+$${coreStats.bestTrade.pnl.toFixed(2)}`} sub={coreStats.bestTrade.symbol} color="emerald" icon={<TrendingUp size={16} />} />
        <MiniStatCard label="Worst Trade" value={`-$${Math.abs(coreStats.worstTrade.pnl).toFixed(2)}`} sub={coreStats.worstTrade.symbol} color="red" icon={<TrendingDown size={16} />} />
        <MiniStatCard label="Best Streak" value={`${coreStats.maxWinStreak} Wins`} sub="Consecutive" color="emerald" icon={<Flame size={16} />} />
        <MiniStatCard label="Worst Streak" value={`${coreStats.maxLossStreak} Losses`} sub="Consecutive" color="red" icon={<AlertTriangle size={16} />} />
      </div>

      {/* ============================================ */}
      {/* WHAT WORKED vs WHAT DIDN'T */}
      {/* ============================================ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* WHAT WORKED */}
        <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle2 className="text-emerald-400" size={20} />
            <h3 className="text-lg font-bold text-emerald-400">What Worked</h3>
          </div>
          <div className="space-y-3">
            {/* Best Sessions */}
            {sessionStats.filter(s => s.totalPnL > 0).length > 0 && (
              <BreakdownSection title="Best Sessions" icon={<Clock size={14} />}>
                {sessionStats.filter(s => s.totalPnL > 0).map((s) => (
                  <BreakdownRow key={s.session} label={s.session} winRate={s.winRate} pnl={s.totalPnL} trades={s.totalTrades} />
                ))}
              </BreakdownSection>
            )}

            {/* Best Assets */}
            {assetStats.filter(a => a.totalPnL > 0).length > 0 && (
              <BreakdownSection title="Best Assets" icon={<Layers size={14} />}>
                {assetStats.filter(a => a.totalPnL > 0).map((a) => (
                  <BreakdownRow key={a.asset} label={a.asset} winRate={a.winRate} pnl={a.totalPnL} trades={a.totalTrades} />
                ))}
              </BreakdownSection>
            )}

            {/* Best Symbols */}
            {symbolStats.filter(s => s.totalPnL > 0).length > 0 && (
              <BreakdownSection title="Best Symbols" icon={<BarChart3 size={14} />}>
                {symbolStats.filter(s => s.totalPnL > 0).map((s) => (
                  <BreakdownRow key={s.symbol} label={s.symbol} winRate={s.winRate} pnl={s.totalPnL} trades={s.totalTrades} />
                ))}
              </BreakdownSection>
            )}

            {/* Profitable Confluences */}
            {confluenceStats.filter(c => c.winRate >= 50).length > 0 && (
              <BreakdownSection title="Winning Confluences" icon={<Target size={14} />}>
                {confluenceStats.filter(c => c.winRate >= 50).sort((a, b) => b.winRate - a.winRate).map((c) => (
                  <BreakdownRow key={c.name} label={c.name} winRate={c.winRate} pnl={c.totalPnL} trades={c.totalTrades} />
                ))}
              </BreakdownSection>
            )}

            {/* Positive Emotions */}
            {emotionStats.filter(e => e.winRate >= 50).length > 0 && (
              <BreakdownSection title="Winning Emotions" icon={<Brain size={14} />}>
                {emotionStats.filter(e => e.winRate >= 50).sort((a, b) => b.winRate - a.winRate).map((e) => (
                  <BreakdownRow key={e.emotion} label={e.emotion} winRate={e.winRate} pnl={e.totalPnL} trades={e.totalTrades} />
                ))}
              </BreakdownSection>
            )}

            {/* Winning Tags */}
            {tagStats.filter(t => t.winRate >= 50).length > 0 && (
              <BreakdownSection title="Winning Tags" icon={<Tag size={14} />}>
                {tagStats.filter(t => t.winRate >= 50).sort((a, b) => b.winRate - a.winRate).map((t) => (
                  <BreakdownRow key={t.tag} label={t.tag} winRate={t.winRate} pnl={t.totalPnL} trades={t.totalTrades} />
                ))}
              </BreakdownSection>
            )}
          </div>
        </div>

        {/* WHAT DIDN'T WORK */}
        <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-4">
            <XCircle className="text-red-400" size={20} />
            <h3 className="text-lg font-bold text-red-400">What Didn&apos;t Work</h3>
          </div>
          <div className="space-y-3">
            {/* Worst Sessions */}
            {sessionStats.filter(s => s.totalPnL < 0).length > 0 && (
              <BreakdownSection title="Worst Sessions" icon={<Clock size={14} />}>
                {sessionStats.filter(s => s.totalPnL < 0).sort((a, b) => a.totalPnL - b.totalPnL).map((s) => (
                  <BreakdownRow key={s.session} label={s.session} winRate={s.winRate} pnl={s.totalPnL} trades={s.totalTrades} negative />
                ))}
              </BreakdownSection>
            )}

            {/* Worst Assets */}
            {assetStats.filter(a => a.totalPnL < 0).length > 0 && (
              <BreakdownSection title="Worst Assets" icon={<Layers size={14} />}>
                {assetStats.filter(a => a.totalPnL < 0).sort((a, b) => a.totalPnL - b.totalPnL).map((a) => (
                  <BreakdownRow key={a.asset} label={a.asset} winRate={a.winRate} pnl={a.totalPnL} trades={a.totalTrades} negative />
                ))}
              </BreakdownSection>
            )}

            {/* Worst Symbols */}
            {symbolStats.filter(s => s.totalPnL < 0).length > 0 && (
              <BreakdownSection title="Worst Symbols" icon={<BarChart3 size={14} />}>
                {symbolStats.filter(s => s.totalPnL < 0).sort((a, b) => a.totalPnL - b.totalPnL).map((s) => (
                  <BreakdownRow key={s.symbol} label={s.symbol} winRate={s.winRate} pnl={s.totalPnL} trades={s.totalTrades} negative />
                ))}
              </BreakdownSection>
            )}

            {/* Losing Confluences */}
            {confluenceStats.filter(c => c.winRate < 50).length > 0 && (
              <BreakdownSection title="Losing Confluences" icon={<Target size={14} />}>
                {confluenceStats.filter(c => c.winRate < 50).sort((a, b) => a.winRate - b.winRate).map((c) => (
                  <BreakdownRow key={c.name} label={c.name} winRate={c.winRate} pnl={c.totalPnL} trades={c.totalTrades} negative />
                ))}
              </BreakdownSection>
            )}

            {/* Negative Emotions */}
            {emotionStats.filter(e => e.winRate < 50).length > 0 && (
              <BreakdownSection title="Losing Emotions" icon={<Brain size={14} />}>
                {emotionStats.filter(e => e.winRate < 50).sort((a, b) => a.winRate - b.winRate).map((e) => (
                  <BreakdownRow key={e.emotion} label={e.emotion} winRate={e.winRate} pnl={e.totalPnL} trades={e.totalTrades} negative />
                ))}
              </BreakdownSection>
            )}

            {/* Losing Tags */}
            {tagStats.filter(t => t.winRate < 50).length > 0 && (
              <BreakdownSection title="Losing Tags" icon={<Tag size={14} />}>
                {tagStats.filter(t => t.winRate < 50).sort((a, b) => a.winRate - b.winRate).map((t) => (
                  <BreakdownRow key={t.tag} label={t.tag} winRate={t.winRate} pnl={t.totalPnL} trades={t.totalTrades} negative />
                ))}
              </BreakdownSection>
            )}
          </div>
        </div>
      </div>

      {/* ============================================ */}
      {/* DAY OF WEEK BREAKDOWN */}
      {/* ============================================ */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="text-blue-400" size={18} />
          <h3 className="text-base font-semibold text-white">Day of Week Breakdown</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
          {dayOfWeekStats.map((d) => (
            <div key={d.day} className={`p-3 rounded-lg border ${d.totalPnL >= 0 ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-red-500/20 bg-red-500/5'}`}>
              <p className="text-xs text-slate-400 font-medium">{d.day}</p>
              <p className={`text-sm font-bold ${d.totalPnL >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                {formatCurrency(d.totalPnL)}
              </p>
              <p className="text-xs text-slate-500">{d.totalTrades} trades &middot; {d.winRate.toFixed(0)}% WR</p>
            </div>
          ))}
        </div>
      </div>

      {/* ============================================ */}
      {/* AUTO-GENERATED INSIGHTS */}
      {/* ============================================ */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-4">
          <Zap className="text-amber-400" size={18} />
          <h3 className="text-base font-semibold text-white">Key Insights</h3>
        </div>
        <div className="space-y-2">
          {insights.map((insight, i) => (
            <div key={i} className={`flex items-start gap-3 p-3 rounded-lg ${
              insight.type === 'positive' ? 'bg-emerald-500/5 border border-emerald-500/10' :
              insight.type === 'negative' ? 'bg-red-500/5 border border-red-500/10' :
              'bg-slate-800/50 border border-slate-700'
            }`}>
              {insight.type === 'positive' ? (
                <CheckCircle2 className="text-emerald-400 mt-0.5 shrink-0" size={16} />
              ) : (
                <XCircle className="text-red-400 mt-0.5 shrink-0" size={16} />
              )}
              <p className="text-sm text-slate-300">{insight.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ============================================ */}
      {/* LESSONS LEARNED */}
      {/* ============================================ */}
      <div className="bg-slate-900/60 border border-blue-500/20 rounded-xl p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Award className="text-blue-400" size={18} />
            <h3 className="text-base font-semibold text-white">Lessons Learned</h3>
          </div>
          {!isEditingLessons && (
            <button
              onClick={() => setIsEditingLessons(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 bg-blue-500/10 hover:bg-blue-500/20 rounded-lg transition-all"
            >
              <Edit3 size={12} />
              {lessonsText ? 'Edit' : 'Add Notes'}
            </button>
          )}
        </div>

        {isEditingLessons ? (
          <div className="space-y-3">
            <textarea
              value={lessonsText}
              onChange={(e) => setLessonsText(e.target.value)}
              placeholder="Write your takeaways from this account...&#10;&#10;• What would you do differently?&#10;• What rules will you follow on your next account?&#10;• What setups should you avoid?"
              className="w-full h-40 bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 resize-none"
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => {
                  setLessonsText(account.lessonsLearned || '');
                  setIsEditingLessons(false);
                }}
                className="px-4 py-2 text-sm text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveLessons}
                disabled={isSaving}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-all disabled:opacity-50"
              >
                <Save size={14} />
                {isSaving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        ) : (
          <div>
            {lessonsText ? (
              <div className="bg-slate-800/50 rounded-lg p-4">
                <p className="text-sm text-slate-300 whitespace-pre-wrap">{lessonsText}</p>
              </div>
            ) : (
              <div className="bg-slate-800/30 rounded-lg p-6 text-center">
                <p className="text-slate-500 text-sm">
                  No lessons recorded yet. Click &quot;Add Notes&quot; to write your takeaways from this account.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ============================================ */}
      {/* QUICK RULES FOR NEXT ACCOUNT */}
      {/* ============================================ */}
      <div className="bg-linear-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <ArrowRight className="text-blue-400" size={18} />
          <h3 className="text-base font-semibold text-white">Rules for Your Next Account</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {/* Auto-generate rule suggestions from data */}
          {sessionStats.length > 0 && sessionStats[0].totalPnL > 0 && (
            <RuleCard text={`Focus on ${sessionStats[0].session} session (${sessionStats[0].winRate.toFixed(0)}% WR)`} type="do" />
          )}
          {sessionStats.length > 0 && sessionStats[sessionStats.length - 1].totalPnL < 0 && (
            <RuleCard text={`Avoid or reduce size in ${sessionStats[sessionStats.length - 1].session} session`} type="avoid" />
          )}
          {symbolStats.length > 0 && symbolStats[0].totalPnL > 0 && (
            <RuleCard text={`Keep trading ${symbolStats[0].symbol} (+$${symbolStats[0].totalPnL.toFixed(0)})`} type="do" />
          )}
          {symbolStats.length > 0 && symbolStats[symbolStats.length - 1].totalPnL < 0 && symbolStats.length > 1 && (
            <RuleCard text={`Consider dropping ${symbolStats[symbolStats.length - 1].symbol} (-$${Math.abs(symbolStats[symbolStats.length - 1].totalPnL).toFixed(0)})`} type="avoid" />
          )}
          {coreStats.maxLossStreak >= 3 && (
            <RuleCard text={`Stop after ${Math.min(coreStats.maxLossStreak - 1, 3)} consecutive losses`} type="avoid" />
          )}
          {confluenceStats.filter(c => c.winRate >= 60 && c.totalTrades >= 3).length > 0 && (
            <RuleCard text={`Use ${confluenceStats.filter(c => c.winRate >= 60 && c.totalTrades >= 3).map(c => c.name).join(' + ')} confluences`} type="do" />
          )}
          {emotionStats.find(e => ['Disciplined', 'Patient', 'Focused', 'Calm'].includes(e.emotion) && e.winRate >= 50) && (
            <RuleCard text="Stay disciplined & patient — it paid off" type="do" />
          )}
          {emotionStats.find(e => ['Impulsive', 'Revenge-seeking'].includes(e.emotion) && e.totalTrades >= 2) && (
            <RuleCard text="Never trade impulsively or for revenge" type="avoid" />
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================
// SUB-COMPONENTS
// ============================================

function MiniStatCard({ label, value, sub, color, icon }: {
  label: string;
  value: string;
  sub: string;
  color: 'emerald' | 'red' | 'blue' | 'amber';
  icon: React.ReactNode;
}) {
  const colorMap = {
    emerald: 'border-emerald-500/20 bg-emerald-500/5',
    red: 'border-red-500/20 bg-red-500/5',
    blue: 'border-blue-500/20 bg-blue-500/5',
    amber: 'border-amber-500/20 bg-amber-500/5',
  };
  const textMap = {
    emerald: 'text-emerald-400',
    red: 'text-red-400',
    blue: 'text-blue-400',
    amber: 'text-amber-400',
  };

  return (
    <div className={`p-3 rounded-xl border ${colorMap[color]}`}>
      <div className="flex items-center justify-between mb-1">
        <span className="text-[11px] text-slate-400 font-medium uppercase tracking-wide">{label}</span>
        <span className={textMap[color]}>{icon}</span>
      </div>
      <p className={`text-lg font-bold ${textMap[color]}`}>{value}</p>
      <p className="text-[11px] text-slate-500 mt-0.5 truncate">{sub}</p>
    </div>
  );
}

function BreakdownSection({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-1.5 mb-2">
        <span className="text-slate-400">{icon}</span>
        <span className="text-xs font-medium text-slate-400 uppercase tracking-wide">{title}</span>
      </div>
      <div className="space-y-1">{children}</div>
    </div>
  );
}

function BreakdownRow({ label, winRate, pnl, trades, negative }: {
  label: string;
  winRate: number;
  pnl: number;
  trades: number;
  negative?: boolean;
}) {
  return (
    <div className="flex items-center justify-between bg-slate-800/40 rounded-lg px-3 py-2">
      <div className="flex items-center gap-2">
        <span className="text-sm text-white font-medium">{label}</span>
        <span className="text-[11px] text-slate-500">{trades} trades</span>
      </div>
      <div className="flex items-center gap-3">
        <span className={`text-xs font-medium ${winRate >= 50 ? 'text-emerald-400' : 'text-red-400'}`}>
          {winRate.toFixed(0)}% WR
        </span>
        <span className={`text-xs font-bold ${pnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
          {pnl >= 0 ? '+' : '-'}${Math.abs(pnl).toFixed(0)}
        </span>
      </div>
    </div>
  );
}

function RuleCard({ text, type }: { text: string; type: 'do' | 'avoid' }) {
  return (
    <div className={`flex items-center gap-2 p-3 rounded-lg border ${
      type === 'do' ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-red-500/20 bg-red-500/5'
    }`}>
      {type === 'do' ? (
        <CheckCircle2 className="text-emerald-400 shrink-0" size={14} />
      ) : (
        <XCircle className="text-red-400 shrink-0" size={14} />
      )}
      <span className="text-sm text-slate-300">{text}</span>
    </div>
  );
}
