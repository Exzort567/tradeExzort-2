// ============================================
// CHALLENGE PROGRESS TRACKER
// Shows the trader exactly where they stand in their challenge
// with risk calculations and discipline metrics
// ============================================

'use client';

import { useMemo } from 'react';
import {
  Target,
  TrendingUp,
  TrendingDown,
  Shield,
  AlertTriangle,
  Trophy,
  Flame,
  Calendar,
  Zap,
  CheckCircle2,
} from 'lucide-react';
import { Trade, DailyPlan, TradingAccount, ChallengeAccount } from '@/types';
import { calculateTotalPnL } from '@/lib/accountMetrics';

interface ChallengeProgressProps {
  account: TradingAccount | null;
  trades: Trade[];
  plans: DailyPlan[];
}

export function ChallengeProgress({ account, trades, plans }: ChallengeProgressProps) {
  // Only show for challenge accounts
  if (!account || account.accountType !== 'challenge') return null;

  const challengeAccount = account as ChallengeAccount;

  const metrics = useMemo(() => {
    const initial = challengeAccount.initialBalance || challengeAccount.balance;
    // Calculate real current balance from trades (same as dashboard)
    const accountTrades = trades.filter((t) => t.accountId === challengeAccount.id);
    const totalPnL = calculateTotalPnL(accountTrades);
    const current = initial + totalPnL;
    const targetPercent = challengeAccount.profitTarget;
    const targetBalance = initial * (1 + targetPercent / 100);
    const remaining = targetBalance - current;
    const progressPercent = ((current - initial) / (targetBalance - initial)) * 100;

    // 1% risk calculation
    const riskAmount = current * 0.01;

    // How many 1% risk wins needed (at 2R reward)
    const winsNeeded2R = Math.ceil(remaining / (riskAmount * 2));
    // At 1.5R
    const winsNeeded15R = Math.ceil(remaining / (riskAmount * 1.5));
    // At 1R
    const winsNeeded1R = Math.ceil(remaining / riskAmount);

    // Drawdown info
    const maxDrawdownPercent = challengeAccount.maxDrawdown;
    const maxDrawdownLimit = initial * (1 - maxDrawdownPercent / 100);
    const drawdownRemaining = current - maxDrawdownLimit;
    const drawdownUsedPercent = ((initial - current) / (initial * maxDrawdownPercent / 100)) * 100;

    // Daily loss — use initial balance for max daily drawdown (prop firm rule)
    const maxDailyLossPercent = challengeAccount.maxDailyDrawdown;
    const maxDailyLossAmount = (initial * maxDailyLossPercent) / 100;

    // Discipline streak
    const sortedPlans = [...plans].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    let disciplineStreak = 0;
    for (const plan of sortedPlans) {
      if (plan.allCompleted) {
        disciplineStreak++;
      } else {
        break;
      }
    }

    // Recent plan adherence (last 7 days)
    const recentPlans = sortedPlans.slice(0, 7);
    const followedCount = recentPlans.filter((p) => p.allCompleted).length;
    const adherenceRate = recentPlans.length > 0
      ? (followedCount / recentPlans.length) * 100
      : 0;

    // Today's trade count
    const today = new Date().toISOString().split('T')[0];
    const todayTrades = trades.filter((t) => t.tradeDate.split('T')[0] === today);
    const todayPnL = todayTrades.reduce((sum, t) => sum + t.pnl, 0);

    return {
      initial,
      current,
      targetBalance,
      remaining,
      progressPercent: Math.max(0, Math.min(100, progressPercent)),
      riskAmount,
      winsNeeded2R,
      winsNeeded15R,
      winsNeeded1R,
      maxDrawdownLimit,
      drawdownRemaining,
      drawdownUsedPercent: Math.max(0, Math.min(100, drawdownUsedPercent)),
      maxDailyLossAmount,
      disciplineStreak,
      adherenceRate,
      followedCount,
      recentPlansTotal: recentPlans.length,
      todayTradeCount: todayTrades.length,
      todayPnL,
      isInProfit: current > initial,
      isInDrawdown: current < initial,
    };
  }, [challengeAccount, trades, plans]);

  const getProgressColor = () => {
    if (metrics.progressPercent >= 80) return 'bg-emerald-500';
    if (metrics.progressPercent >= 50) return 'bg-blue-500';
    if (metrics.progressPercent >= 0) return 'bg-amber-500';
    return 'bg-red-500';
  };

  const getDrawdownColor = () => {
    if (metrics.drawdownUsedPercent >= 80) return 'bg-red-500';
    if (metrics.drawdownUsedPercent >= 60) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  return (
    <div className="card p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-yellow-500/10 ring-1 ring-yellow-500/20">
            <Trophy size={20} className="text-yellow-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">Challenge Tracker</h3>
            <p className="text-xs text-slate-400">{challengeAccount.propFirmName || 'Prop Firm Challenge'}</p>
          </div>
        </div>
        {metrics.disciplineStreak > 0 && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-500/10 ring-1 ring-orange-500/20">
            <Flame size={14} className="text-orange-400" />
            <span className="text-xs font-bold text-orange-400">{metrics.disciplineStreak} day streak</span>
          </div>
        )}
      </div>

      {/* Progress to Target */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-400">Progress to Target</span>
          <span className="text-white font-medium">
            ${metrics.current.toLocaleString('en-US', { minimumFractionDigits: 2 })} / ${metrics.targetBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </span>
        </div>
        <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
          <div
            className={`h-full ${getProgressColor()} rounded-full transition-all duration-500`}
            style={{ width: `${Math.max(0, metrics.progressPercent)}%` }}
          />
        </div>
        <div className="flex justify-between text-xs">
          <span className={metrics.isInDrawdown ? 'text-red-400' : 'text-emerald-400'}>
            {metrics.isInDrawdown ? '-' : '+'}${Math.abs(metrics.current - metrics.initial).toFixed(2)}
          </span>
          <span className="text-slate-500">
            ${metrics.remaining.toFixed(2)} remaining
          </span>
        </div>
      </div>

      {/* Drawdown Usage */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-400 flex items-center gap-1.5">
            <Shield size={14} />
            Drawdown Used
          </span>
          <span className={`font-medium ${
            metrics.drawdownUsedPercent >= 80 ? 'text-red-400' :
            metrics.drawdownUsedPercent >= 60 ? 'text-amber-400' : 'text-emerald-400'
          }`}>
            {metrics.drawdownUsedPercent.toFixed(1)}%
          </span>
        </div>
        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
          <div
            className={`h-full ${getDrawdownColor()} rounded-full transition-all duration-500`}
            style={{ width: `${metrics.drawdownUsedPercent}%` }}
          />
        </div>
        <p className="text-xs text-slate-500">
          ${metrics.drawdownRemaining.toFixed(2)} left before max drawdown (stop at ${metrics.maxDrawdownLimit.toLocaleString('en-US', { minimumFractionDigits: 2 })})
        </p>
      </div>

      {/* Key Numbers Grid */}
      <div className="grid grid-cols-2 gap-3">
        {/* 1% Risk Amount */}
        <div className="rounded-xl bg-blue-500/5 border border-blue-500/20 p-3 space-y-1">
          <div className="flex items-center gap-1.5">
            <Target size={14} className="text-blue-400" />
            <span className="text-xs text-blue-400 font-medium">1% Risk</span>
          </div>
          <p className="text-xl font-bold text-white">${metrics.riskAmount.toFixed(2)}</p>
          <p className="text-[10px] text-slate-500">Max loss per trade</p>
        </div>

        {/* Max Daily Loss */}
        <div className="rounded-xl bg-red-500/5 border border-red-500/20 p-3 space-y-1">
          <div className="flex items-center gap-1.5">
            <AlertTriangle size={14} className="text-red-400" />
            <span className="text-xs text-red-400 font-medium">Daily Loss Limit</span>
          </div>
          <p className="text-xl font-bold text-white">${metrics.maxDailyLossAmount.toFixed(2)}</p>
          <p className="text-[10px] text-slate-500">Max daily drawdown</p>
        </div>

        {/* Wins needed */}
        <div className="rounded-xl bg-emerald-500/5 border border-emerald-500/20 p-3 space-y-1">
          <div className="flex items-center gap-1.5">
            <TrendingUp size={14} className="text-emerald-400" />
            <span className="text-xs text-emerald-400 font-medium">Wins to Pass</span>
          </div>
          <div className="space-y-0.5">
            <p className="text-lg font-bold text-white">{metrics.winsNeeded2R} wins <span className="text-xs text-slate-500">at 2R</span></p>
            <p className="text-xs text-slate-400">{metrics.winsNeeded15R} wins at 1.5R • {metrics.winsNeeded1R} at 1R</p>
          </div>
        </div>

        {/* Discipline Adherence */}
        <div className="rounded-xl bg-purple-500/5 border border-purple-500/20 p-3 space-y-1">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 size={14} className="text-purple-400" />
            <span className="text-xs text-purple-400 font-medium">Plan Adherence</span>
          </div>
          <p className="text-xl font-bold text-white">{metrics.adherenceRate.toFixed(0)}%</p>
          <p className="text-[10px] text-slate-500">
            {metrics.followedCount}/{metrics.recentPlansTotal} days followed (last 7d)
          </p>
        </div>
      </div>

      {/* Motivational Message */}
      <div className={`rounded-xl border p-4 ${
        metrics.isInDrawdown
          ? 'bg-amber-500/5 border-amber-500/20'
          : 'bg-emerald-500/5 border-emerald-500/20'
      }`}>
        {metrics.isInDrawdown ? (
          <div className="space-y-1">
            <p className="text-sm font-medium text-amber-400">
              💪 You&apos;re in drawdown — that&apos;s okay. Focus on the process.
            </p>
            <p className="text-xs text-slate-400">
              At 1% risk with 2R trades, you need just {metrics.winsNeeded2R} quality wins to pass.
              One A+ setup at a time. No revenge trading. Trust your plan.
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            <p className="text-sm font-medium text-emerald-400">
              🎯 You&apos;re on track! Keep the discipline up.
            </p>
            <p className="text-xs text-slate-400">
              Only ${metrics.remaining.toFixed(2)} left. Don&apos;t get greedy now.
              Stick to A+ setups and 1% risk. You&apos;re almost there.
            </p>
          </div>
        )}
      </div>

      {/* Daily Reminder */}
      <div className="text-center pt-2 border-t border-slate-700/30">
        <p className="text-xs text-slate-500 italic">
          &quot;You don&apos;t need to trade every day. You need to trade well on the days you trade.&quot;
        </p>
      </div>
    </div>
  );
}
