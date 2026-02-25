// ============================================
// DASHBOARD PAGE - REDESIGNED
// ============================================

'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useAccountContext } from '@/contexts/AccountContext';
import { useTrades } from '@/hooks/useTrades';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useAccountMetrics } from '@/hooks/useAccountMetrics';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { StatCard, MiniStat } from '@/components/ui/StatCard';
import {
  EquityCurveChart,
  WinLossChart,
  SessionPnLChart,
  AssetTypePnLChart,
  MonthlyPerformanceChart,
  DayOfWeekChart,
  PnLDistributionChart,
  CumulativeWinRateChart,
  EmotionPerformanceChart,
} from '@/components/charts/DashboardCharts';
import {
  TrendingUp,
  TrendingDown,
  BarChart3,
  Target,
  Award,
  AlertTriangle,
  Percent,
  Scale,
  Wallet,
  Shield,
  AlertCircle,
  Eye,
  EyeOff,
  Flame,
  Zap,
  Activity,
  CalendarDays,
  Trophy,
  Crosshair,
  Brain,
  Layers,
  LineChart,
} from 'lucide-react';
import { useRef, useEffect, useState } from 'react';
import { useStaggerChildren } from '@/lib/animations';

export default function DashboardPage() {
  const { user } = useAuth();
  const { selectedAccountId, selectedAccount } = useAccountContext();
  const { trades, loading } = useTrades(user?.id || null, selectedAccountId);
  const {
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
  } = useAnalytics(trades);
  
  // Calculate account metrics
  const accountMetrics = useAccountMetrics(selectedAccount, trades);
  
  // Balance visibility state
  const [showBalance, setShowBalance] = useState(true);

  // GSAP animation refs
  const statsGridRef = useRef<HTMLDivElement>(null);
  const chartsRef = useRef<HTMLDivElement>(null);
  
  // Load balance visibility preference from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('show-balance');
    if (saved !== null) {
      setShowBalance(saved === 'true');
    }
  }, []);
  
  // Save balance visibility preference
  const toggleBalanceVisibility = () => {
    const newValue = !showBalance;
    setShowBalance(newValue);
    localStorage.setItem('show-balance', String(newValue));
  };

  // Animate stats cards with stagger
  useStaggerChildren(statsGridRef, { delay: 0.2, stagger: 0.1 });
  
  // Animate charts with stagger
  useStaggerChildren(chartsRef, { delay: 0.5, stagger: 0.15 });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const formatPnL = (pnl: number) => {
    const prefix = pnl > 0 ? '+' : '';
    return prefix + '$' + pnl.toFixed(2);
  };

  const formatCurrency = (amount: number) => {
    if (!showBalance) return '••••••';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const formatProfitFactor = (pf: number) => {
    if (pf === Infinity) return '∞';
    if (pf === 0) return '0.00';
    return pf.toFixed(2);
  };

  return (
    <div className="space-y-6 animate-fadeIn max-w-7xl mx-auto p-4 md:p-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
            Dashboard
          </h1>
          <p className="text-blue-300/60 mt-1 text-sm">
            {selectedAccount 
              ? 'Viewing stats for ' + selectedAccount.name
              : 'Track your trading performance'
            }
          </p>
        </div>
        {selectedAccount && (
          <button
            onClick={toggleBalanceVisibility}
            className="p-2.5 hover:bg-white/5 rounded-xl transition-all duration-200 border border-transparent hover:border-white/10"
            title={showBalance ? 'Hide balance' : 'Show balance'}
          >
            {showBalance ? (
              <Eye className="text-blue-300/50 hover:text-blue-200" size={18} />
            ) : (
              <EyeOff className="text-blue-300/50 hover:text-blue-200" size={18} />
            )}
          </button>
        )}
      </div>

      {/* Account Balance & Metrics - Only show for specific account */}
      {selectedAccount && accountMetrics && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Current Balance */}
          <StatCard
            label="Current Balance"
            value={formatCurrency(accountMetrics.currentBalance)}
            subtitle={'Started: ' + formatCurrency(accountMetrics.startingBalance)}
            icon={<Wallet className="text-blue-400" size={20} />}
            iconBg="bg-blue-400/10"
            trend={accountMetrics.totalPnL >= 0 ? 'up' : 'down'}
            accentColor="#60a5fa"
          />

          {/* Challenge Account - Profit Target */}
          {selectedAccount.accountType === 'challenge' && accountMetrics.profitTarget && (
            <StatCard
              label="Profit Target"
              value={formatCurrency(accountMetrics.profitProgress || 0)}
              subtitle={'Goal: ' + formatCurrency(accountMetrics.profitTarget)}
              icon={<Target className="text-emerald-400" size={20} />}
              iconBg="bg-emerald-400/10"
              trend={
                (accountMetrics.profitProgress || 0) >= accountMetrics.profitTarget
                  ? 'up'
                  : undefined
              }
              accentColor="#34d399"
            />
          )}

          {/* Funded/Challenge - Daily Loss */}
          {(selectedAccount.accountType === 'funded' || selectedAccount.accountType === 'challenge') && (
            <StatCard
              label="Daily Loss"
              value={formatCurrency(accountMetrics.dailyLoss)}
              subtitle={'Max: ' + formatCurrency(accountMetrics.maxDailyLossLimit) + ' (' + accountMetrics.dailyLossPercentage.toFixed(1) + '%)'}
              icon={
                accountMetrics.isViolatingDailyLoss ? (
                  <AlertCircle className="text-red-400" size={20} />
                ) : (
                  <Shield className="text-amber-400" size={20} />
                )
              }
              iconBg={
                accountMetrics.isViolatingDailyLoss
                  ? 'bg-red-400/10'
                  : 'bg-amber-400/10'
              }
              trend={accountMetrics.isViolatingDailyLoss ? 'down' : undefined}
              accentColor={accountMetrics.isViolatingDailyLoss ? '#f87171' : '#fbbf24'}
            />
          )}

          {/* Funded/Challenge - Max Drawdown */}
          {(selectedAccount.accountType === 'funded' || selectedAccount.accountType === 'challenge') && (
            <StatCard
              label="Max Drawdown"
              value={formatCurrency(accountMetrics.currentDrawdown)}
              subtitle={'Limit: ' + formatCurrency(accountMetrics.maxDrawdownLimit) + ' (' + accountMetrics.maxDrawdownPercentage.toFixed(1) + '%)'}
              icon={
                accountMetrics.isViolatingMaxDrawdown ? (
                  <AlertCircle className="text-red-500" size={20} />
                ) : (
                  <AlertTriangle className="text-yellow-400" size={20} />
                )
              }
              iconBg={
                accountMetrics.isViolatingMaxDrawdown
                  ? 'bg-red-500/10'
                  : 'bg-yellow-400/10'
              }
              trend={accountMetrics.isViolatingMaxDrawdown ? 'down' : undefined}
              accentColor={accountMetrics.isViolatingMaxDrawdown ? '#ef4444' : '#facc15'}
            />
          )}

          {/* Funded/Challenge - Consistency Rule */}
          {(selectedAccount.accountType === 'funded' || selectedAccount.accountType === 'challenge') && 
           accountMetrics.consistencyLimit && accountMetrics.consistencyLimit > 0 && (
            <StatCard
              label="Consistency"
              value={(accountMetrics.consistencyPercentage?.toFixed(1) || '0.0') + '%'}
              subtitle={'Limit: ' + accountMetrics.consistencyLimit + '% | Best Day: ' + formatCurrency(accountMetrics.bestDayProfit || 0)}
              icon={
                accountMetrics.isViolatingConsistency ? (
                  <AlertCircle className="text-red-400" size={20} />
                ) : (
                  <Award className="text-violet-400" size={20} />
                )
              }
              iconBg={
                accountMetrics.isViolatingConsistency
                  ? 'bg-red-400/10'
                  : 'bg-violet-400/10'
              }
              trend={accountMetrics.isViolatingConsistency ? 'down' : 'up'}
              accentColor={accountMetrics.isViolatingConsistency ? '#f87171' : '#a78bfa'}
            />
          )}
        </div>
      )}

      {/* ============================================ */}
      {/* PRIMARY METRICS ROW */}
      {/* ============================================ */}
      <div ref={statsGridRef} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Win Rate"
          value={stats.winRate.toFixed(1) + '%'}
          subtitle={stats.winCount + 'W / ' + stats.lossCount + 'L' + (stats.breakevenCount > 0 ? ' / ' + stats.breakevenCount + 'BE' : '')}
          icon={<Percent className="text-cyan-400" size={20} />}
          iconBg="bg-cyan-400/10"
          trend={stats.winRate >= 50 ? 'up' : stats.totalTrades > 0 ? 'down' : undefined}
          accentColor="#22d3ee"
        />
        <StatCard
          label="Net P&L"
          value={formatPnL(stats.netPnL)}
          subtitle={'Avg: ' + formatPnL(stats.averagePnlPerTrade) + ' / trade'}
          icon={
            stats.netPnL >= 0 ? (
              <TrendingUp className="text-emerald-400" size={20} />
            ) : (
              <TrendingDown className="text-red-400" size={20} />
            )
          }
          iconBg={stats.netPnL >= 0 ? 'bg-emerald-400/10' : 'bg-red-400/10'}
          trend={stats.netPnL >= 0 ? 'up' : 'down'}
          accentColor={stats.netPnL >= 0 ? '#34d399' : '#f87171'}
        />
        <StatCard
          label="Profit Factor"
          value={formatProfitFactor(stats.profitFactor)}
          subtitle={'Gross P: $' + stats.grossProfit.toFixed(0) + ' | L: $' + stats.grossLoss.toFixed(0)}
          icon={<Crosshair className="text-violet-400" size={20} />}
          iconBg="bg-violet-400/10"
          trend={stats.profitFactor >= 1 ? 'up' : stats.totalTrades > 0 ? 'down' : undefined}
          accentColor="#a78bfa"
        />
        <StatCard
          label="Expectancy"
          value={formatPnL(stats.expectancy)}
          subtitle="Expected $ per trade"
          icon={<Zap className="text-amber-400" size={20} />}
          iconBg="bg-amber-400/10"
          trend={stats.expectancy >= 0 ? 'up' : stats.totalTrades > 0 ? 'down' : undefined}
          accentColor="#fbbf24"
        />
      </div>

      {/* ============================================ */}
      {/* SECONDARY METRICS ROW */}
      {/* ============================================ */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Risk:Reward"
          value={stats.riskRewardRatio.toFixed(2)}
          subtitle={'Avg Win: ' + formatPnL(stats.averageWin)}
          icon={<Scale className="text-sky-400" size={20} />}
          iconBg="bg-sky-400/10"
          trend={stats.riskRewardRatio >= 1 ? 'up' : stats.totalTrades > 0 ? 'down' : undefined}
          accentColor="#38bdf8"
        />
        <StatCard
          label="Current Streak"
          value={
            stats.currentStreak.type === 'win'
              ? stats.currentStreak.count + ' Wins'
              : stats.currentStreak.type === 'loss'
              ? stats.currentStreak.count + ' Losses'
              : '-'
          }
          subtitle={'Best: ' + stats.maxConsecutiveWins + 'W | Worst: ' + stats.maxConsecutiveLosses + 'L'}
          icon={<Flame className={stats.currentStreak.type === 'win' ? 'text-emerald-400' : stats.currentStreak.type === 'loss' ? 'text-red-400' : 'text-slate-400'} size={20} />}
          iconBg={stats.currentStreak.type === 'win' ? 'bg-emerald-400/10' : stats.currentStreak.type === 'loss' ? 'bg-red-400/10' : 'bg-slate-400/10'}
          trend={stats.currentStreak.type === 'win' ? 'up' : stats.currentStreak.type === 'loss' ? 'down' : undefined}
          accentColor={stats.currentStreak.type === 'win' ? '#34d399' : stats.currentStreak.type === 'loss' ? '#f87171' : '#64748b'}
        />
        <StatCard
          label="Total Trades"
          value={stats.totalTrades}
          subtitle={stats.totalTradingDays + ' trading days'}
          icon={<BarChart3 className="text-indigo-400" size={20} />}
          iconBg="bg-indigo-400/10"
          accentColor="#818cf8"
        />
        <StatCard
          label="Avg Loss"
          value={'-$' + stats.averageLoss.toFixed(2)}
          subtitle={'Largest Loss: -$' + stats.largestLoss.toFixed(2)}
          icon={<AlertTriangle className="text-red-400" size={20} />}
          iconBg="bg-red-400/10"
          trend="down"
          accentColor="#f87171"
        />
      </div>

      {/* ============================================ */}
      {/* BEST/WORST TRADE HIGHLIGHT */}
      {/* ============================================ */}
      {stats.totalTrades > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Best Trade */}
          <div className="glass-card p-5 relative overflow-hidden group">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-500 to-emerald-300 opacity-60 group-hover:opacity-100 transition-opacity" />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-wider font-semibold text-blue-300/60">Best Trade</p>
                <p className="text-2xl font-bold text-emerald-400 mt-1">
                  {stats.bestTrade ? formatPnL(stats.bestTrade.pnl) : 'N/A'}
                </p>
                <p className="text-xs text-blue-300/50 mt-1">{stats.bestTrade?.symbol || '-'}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-400/10 flex items-center justify-center">
                <Trophy className="text-emerald-400" size={20} />
              </div>
            </div>
          </div>

          {/* Worst Trade */}
          <div className="glass-card p-5 relative overflow-hidden group">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-red-500 to-red-300 opacity-60 group-hover:opacity-100 transition-opacity" />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-wider font-semibold text-blue-300/60">Worst Trade</p>
                <p className="text-2xl font-bold text-red-400 mt-1">
                  {stats.worstTrade ? formatPnL(stats.worstTrade.pnl) : 'N/A'}
                </p>
                <p className="text-xs text-blue-300/50 mt-1">{stats.worstTrade?.symbol || '-'}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-red-400/10 flex items-center justify-center">
                <TrendingDown className="text-red-400" size={20} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================ */}
      {/* CHARTS SECTION */}
      {/* ============================================ */}
      <div ref={chartsRef} className="space-y-5">
        {/* Equity Curve - Full Width */}
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="text-cyan-400" size={18} />
            <h3 className="text-sm font-semibold text-blue-100/80 uppercase tracking-wider">
              Equity Curve
            </h3>
          </div>
          <EquityCurveChart data={equityCurve} />
        </div>

        {/* Row 2: Win/Loss + Day of Week */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="glass-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Target className="text-emerald-400" size={18} />
              <h3 className="text-sm font-semibold text-blue-100/80 uppercase tracking-wider">
                Win / Loss Distribution
              </h3>
            </div>
            <WinLossChart data={winLossDistribution} />
          </div>

          <div className="glass-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <CalendarDays className="text-violet-400" size={18} />
              <h3 className="text-sm font-semibold text-blue-100/80 uppercase tracking-wider">
                Day of Week Performance
              </h3>
            </div>
            <DayOfWeekChart data={dayOfWeekPerformance} />
          </div>
        </div>

        {/* Row 3: Session + Asset Type */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="glass-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Zap className="text-amber-400" size={18} />
              <h3 className="text-sm font-semibold text-blue-100/80 uppercase tracking-wider">
                P&L by Session
              </h3>
            </div>
            <SessionPnLChart data={pnlBySession} />
          </div>

          <div className="glass-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="text-indigo-400" size={18} />
              <h3 className="text-sm font-semibold text-blue-100/80 uppercase tracking-wider">
                P&L by Asset Type
              </h3>
            </div>
            <AssetTypePnLChart data={pnlByAssetType} />
          </div>
        </div>

        {/* Row 4: P&L Distribution + Cumulative Win Rate */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="glass-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Layers className="text-teal-400" size={18} />
              <h3 className="text-sm font-semibold text-blue-100/80 uppercase tracking-wider">
                P&L Distribution
              </h3>
            </div>
            <PnLDistributionChart data={pnlDistribution} />
          </div>

          <div className="glass-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <LineChart className="text-blue-400" size={18} />
              <h3 className="text-sm font-semibold text-blue-100/80 uppercase tracking-wider">
                Cumulative Win Rate
              </h3>
            </div>
            <CumulativeWinRateChart data={cumulativeWinRate} />
          </div>
        </div>

        {/* Row 5: Emotion Performance */}
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Brain className="text-pink-400" size={18} />
            <h3 className="text-sm font-semibold text-blue-100/80 uppercase tracking-wider">
              Performance by Emotion
            </h3>
          </div>
          <EmotionPerformanceChart data={emotionPerformance} />
        </div>

        {/* Monthly Performance - Full Width */}
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <CalendarDays className="text-sky-400" size={18} />
            <h3 className="text-sm font-semibold text-blue-100/80 uppercase tracking-wider">
              Monthly Performance
            </h3>
          </div>
          <MonthlyPerformanceChart data={monthlyPerformance} />
        </div>
      </div>

      {/* Empty State */}
      {trades.length === 0 && (
        <div className="glass-card p-10 md:p-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-cyan-400/10 flex items-center justify-center mx-auto mb-4">
            <BarChart3 className="text-cyan-400" size={28} />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">
            No trades yet
          </h3>
          <p className="text-slate-500 mb-6 text-sm max-w-md mx-auto">
            Start adding trades to see your analytics, performance metrics, and insights.
          </p>
          <a href="/trades/new" className="btn-primary inline-block">
            Add Your First Trade
          </a>
        </div>
      )}
    </div>
  );
}
