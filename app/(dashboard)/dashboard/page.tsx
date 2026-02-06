// ============================================
// DASHBOARD PAGE
// ============================================

'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useAccountContext } from '@/contexts/AccountContext';
import { useTrades } from '@/hooks/useTrades';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useAccountMetrics } from '@/hooks/useAccountMetrics';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { StatCard } from '@/components/ui/StatCard';
import {
  EquityCurveChart,
  WinLossChart,
  SessionPnLChart,
  AssetTypePnLChart,
  MonthlyPerformanceChart,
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
    return `${prefix}$${pnl.toFixed(2)}`;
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

  return (
    <div className="space-y-5 animate-fadeIn max-w-7xl mx-auto p-4 md:p-6">
      {/* Page Header */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-300 mt-1 text-sm md:text-base">
            {selectedAccount 
              ? `Viewing stats for ${selectedAccount.name}`
              : 'Track your trading performance at a glance'
            }
          </p>
        </div>
        {selectedAccount && (
          <button
            onClick={toggleBalanceVisibility}
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
            title={showBalance ? 'Hide balance' : 'Show balance'}
          >
            {showBalance ? (
              <Eye className="text-slate-400 hover:text-white" size={20} />
            ) : (
              <EyeOff className="text-slate-400 hover:text-white" size={20} />
            )}
          </button>
        )}
      </div>

      {/* Account Balance & Metrics - Only show for specific account */}
      {selectedAccount && accountMetrics && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 mb-5">
          {/* Current Balance */}
          <StatCard
            label="Current Balance"
            value={formatCurrency(accountMetrics.currentBalance)}
            subtitle={`Started: ${formatCurrency(accountMetrics.startingBalance)}`}
            icon={<Wallet className="text-blue-400" size={24} />}
            iconBg="bg-blue-400/10"
            trend={accountMetrics.totalPnL >= 0 ? 'up' : 'down'}
          />

          {/* Challenge Account - Profit Target */}
          {selectedAccount.accountType === 'challenge' && accountMetrics.profitTarget && (
            <StatCard
              label="Profit Target"
              value={formatCurrency(accountMetrics.profitProgress || 0)}
              subtitle={`Goal: ${formatCurrency(accountMetrics.profitTarget)}`}
              icon={<Target className="text-green-400" size={24} />}
              iconBg="bg-green-400/10"
              trend={
                (accountMetrics.profitProgress || 0) >= accountMetrics.profitTarget
                  ? 'up'
                  : undefined
              }
            />
          )}

          {/* Funded/Challenge - Daily Loss */}
          {(selectedAccount.accountType === 'funded' || selectedAccount.accountType === 'challenge') && (
            <StatCard
              label="Daily Loss"
              value={formatCurrency(accountMetrics.dailyLoss)}
              subtitle={`Max: ${formatCurrency(accountMetrics.maxDailyLossLimit)} (${accountMetrics.dailyLossPercentage.toFixed(1)}%)`}
              icon={
                accountMetrics.isViolatingDailyLoss ? (
                  <AlertCircle className="text-red-400" size={24} />
                ) : (
                  <Shield className="text-orange-400" size={24} />
                )
              }
              iconBg={
                accountMetrics.isViolatingDailyLoss
                  ? 'bg-red-400/10'
                  : 'bg-orange-400/10'
              }
              trend={accountMetrics.isViolatingDailyLoss ? 'down' : undefined}
            />
          )}

          {/* Funded/Challenge - Max Drawdown */}
          {(selectedAccount.accountType === 'funded' || selectedAccount.accountType === 'challenge') && (
            <StatCard
              label="Max Drawdown"
              value={formatCurrency(accountMetrics.currentDrawdown)}
              subtitle={`Limit: ${formatCurrency(accountMetrics.maxDrawdownLimit)} (${accountMetrics.maxDrawdownPercentage.toFixed(1)}%)`}
              icon={
                accountMetrics.isViolatingMaxDrawdown ? (
                  <AlertCircle className="text-red-500" size={24} />
                ) : (
                  <AlertTriangle className="text-yellow-400" size={24} />
                )
              }
              iconBg={
                accountMetrics.isViolatingMaxDrawdown
                  ? 'bg-red-500/10'
                  : 'bg-yellow-400/10'
              }
              trend={accountMetrics.isViolatingMaxDrawdown ? 'down' : undefined}
            />
          )}

          {/* Funded/Challenge - Consistency Rule */}
          {(selectedAccount.accountType === 'funded' || selectedAccount.accountType === 'challenge') && 
           accountMetrics.consistencyLimit && accountMetrics.consistencyLimit > 0 && (
            <StatCard
              label="Consistency"
              value={`${accountMetrics.consistencyPercentage?.toFixed(1) || '0.0'}%`}
              subtitle={`Limit: ${accountMetrics.consistencyLimit}% | Best Day: ${formatCurrency(accountMetrics.bestDayProfit || 0)}`}
              icon={
                accountMetrics.isViolatingConsistency ? (
                  <AlertCircle className="text-red-400" size={24} />
                ) : (
                  <Award className="text-purple-400" size={24} />
                )
              }
              iconBg={
                accountMetrics.isViolatingConsistency
                  ? 'bg-red-400/10'
                  : 'bg-purple-400/10'
              }
              trend={accountMetrics.isViolatingConsistency ? 'down' : 'up'}
            />
          )}
        </div>
      )}

      {/* Stats Grid */}
      <div ref={statsGridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
        <StatCard
          label="Win Rate"
          value={`${stats.winRate.toFixed(1)}%`}
          icon={<Percent className="text-[var(--primary)]" size={24} />}
          iconBg="bg-[var(--primary)]/10"
          trend={stats.winRate >= 50 ? 'up' : 'down'}
        />
        <StatCard
          label="Total Trades"
          value={stats.totalTrades}
          icon={<BarChart3 className="text-[var(--secondary)]" size={24} />}
          iconBg="bg-[var(--secondary)]/10"
        />
        <StatCard
          label="Net P&L"
          value={formatPnL(stats.netPnL)}
          icon={
            stats.netPnL >= 0 ? (
              <TrendingUp className="text-green-500" size={24} />
            ) : (
              <TrendingDown className="text-red-500" size={24} />
            )
          }
          iconBg={stats.netPnL >= 0 ? 'bg-green-500/10' : 'bg-red-500/10'}
          trend={stats.netPnL >= 0 ? 'up' : 'down'}
        />
        <StatCard
          label="Risk-Reward"
          value={stats.riskRewardRatio.toFixed(2)}
          icon={<Scale className="text-[var(--accent)]" size={24} />}
          iconBg="bg-[var(--accent)]/20"
          trend={stats.riskRewardRatio >= 1 ? 'up' : 'down'}
        />
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
        <StatCard
          label="Average Win"
          value={formatPnL(stats.averageWin)}
          icon={<Target className="text-green-500" size={24} />}
          iconBg="bg-green-500/10"
          trend="up"
        />
        <StatCard
          label="Average Loss"
          value={`-$${stats.averageLoss.toFixed(2)}`}
          icon={<AlertTriangle className="text-red-500" size={24} />}
          iconBg="bg-red-500/10"
          trend="down"
        />
        <StatCard
          label="Best Trade"
          value={stats.bestTrade ? formatPnL(stats.bestTrade.pnl) : 'N/A'}
          subtitle={stats.bestTrade?.symbol}
          icon={<Award className="text-amber-500" size={24} />}
          iconBg="bg-amber-500/10"
          trend="up"
        />
        <StatCard
          label="Worst Trade"
          value={stats.worstTrade ? formatPnL(stats.worstTrade.pnl) : 'N/A'}
          subtitle={stats.worstTrade?.symbol}
          icon={<TrendingDown className="text-red-500" size={24} />}
          iconBg="bg-red-500/10"
          trend="down"
        />
      </div>

      {/* Charts Section */}
      <div ref={chartsRef} className="space-y-4 md:space-y-5">
        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5">
          {/* Equity Curve */}
          <div className="glass-card p-4 md:p-5">
            <h3 className="text-base md:text-lg font-semibold text-white mb-3">
              Equity Curve
            </h3>
            <EquityCurveChart data={equityCurve} />
          </div>

          {/* Win/Loss Distribution */}
          <div className="glass-card p-4 md:p-5">
            <h3 className="text-base md:text-lg font-semibold text-white mb-3">
              Win/Loss Distribution
            </h3>
            <WinLossChart data={winLossDistribution} />
          </div>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5">
          {/* PnL by Session */}
          <div className="glass-card p-4 md:p-5">
            <h3 className="text-base md:text-lg font-semibold text-white mb-3">
              P&L by Session
            </h3>
            <SessionPnLChart data={pnlBySession} />
          </div>

          {/* PnL by Asset Type */}
          <div className="glass-card p-4 md:p-5">
            <h3 className="text-base md:text-lg font-semibold text-white mb-3">
              P&L by Asset Type
            </h3>
            <AssetTypePnLChart data={pnlByAssetType} />
          </div>
        </div>

        {/* Monthly Performance */}
        <div className="glass-card p-4 md:p-5">
          <h3 className="text-base md:text-lg font-semibold text-white mb-3">
            Monthly Performance
          </h3>
          <MonthlyPerformanceChart data={monthlyPerformance} />
        </div>
      </div>

      {/* Empty State */}
      {trades.length === 0 && (
        <div className="glass-card p-8 md:p-12 text-center">
          <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-[var(--primary)]/10 flex items-center justify-center mx-auto mb-3 md:mb-4">
            <BarChart3 className="text-[var(--primary)]" size={28} />
          </div>
          <h3 className="text-lg md:text-xl font-semibold text-white mb-2">
            No trades yet
          </h3>
          <p className="text-slate-300 mb-4 md:mb-6 text-sm md:text-base">
            Start adding trades to see your analytics and performance metrics.
          </p>
          <a href="/trades/new" className="btn-primary inline-block">
            Add Your First Trade
          </a>
        </div>
      )}
    </div>
  );
}
