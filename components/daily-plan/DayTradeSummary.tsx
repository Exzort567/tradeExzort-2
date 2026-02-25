// ============================================
// DAY TRADE SUMMARY COMPONENT
// Shows trades + PnL for a selected day alongside plan status
// ============================================

'use client';

import { useMemo, useState } from 'react';
import { Trade, DailyPlan } from '@/types';
import {
  TrendingUp,
  TrendingDown,
  BarChart3,
  CheckCircle2,
  Circle,
  XCircle,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
} from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { TradeDetail } from '@/components/trades/TradeDetail';

interface DayTradeSummaryProps {
  date: string;
  trades: Trade[];
  plan?: DailyPlan | null;
}

export function DayTradeSummary({ date, trades, plan }: DayTradeSummaryProps) {
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);

  const dayTrades = useMemo(() => {
    const dateStr = date.split('T')[0];
    return trades.filter((t) => t.tradeDate.split('T')[0] === dateStr);
  }, [trades, date]);

  const stats = useMemo(() => {
    const totalPnl = dayTrades.reduce((sum, t) => sum + t.pnl, 0);
    const wins = dayTrades.filter((t) => t.pnl > 0);
    const losses = dayTrades.filter((t) => t.pnl < 0);
    const breakeven = dayTrades.filter((t) => t.pnl === 0);
    const winRate =
      dayTrades.length > 0 ? (wins.length / dayTrades.length) * 100 : 0;

    return { totalPnl, wins, losses, breakeven, winRate };
  }, [dayTrades]);

  const formattedDate = new Date(date + 'T00:00:00').toLocaleDateString(
    'en-US',
    {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }
  );

  const planStatus = plan
    ? plan.allCompleted
      ? 'followed'
      : plan.items.some((i) => i.completed)
      ? 'partial'
      : 'missed'
    : 'none';

  const getCorrelationMessage = () => {
    if (!plan || dayTrades.length === 0) return null;

    if (plan.allCompleted && stats.totalPnl > 0) {
      return {
        text: 'Plan followed + Profitable day!',
        color: 'text-emerald-400',
        bg: 'bg-emerald-500/10 border-emerald-500/20',
      };
    }
    if (plan.allCompleted && stats.totalPnl < 0) {
      return {
        text: 'Plan followed but loss day — stick to the process',
        color: 'text-amber-400',
        bg: 'bg-amber-500/10 border-amber-500/20',
      };
    }
    if (!plan.allCompleted && stats.totalPnl > 0) {
      return {
        text: 'Profitable but plan not fully followed — stay disciplined',
        color: 'text-amber-400',
        bg: 'bg-amber-500/10 border-amber-500/20',
      };
    }
    if (!plan.allCompleted && stats.totalPnl < 0) {
      return {
        text: 'Plan not followed + Loss day — discipline matters',
        color: 'text-red-400',
        bg: 'bg-red-500/10 border-red-500/20',
      };
    }
    return null;
  };

  const correlation = getCorrelationMessage();

  return (
    <div className="card p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-500/10 ring-1 ring-blue-500/20">
            <BarChart3 size={20} className="text-blue-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">Day Summary</h3>
            <p className="text-xs text-slate-400">{formattedDate}</p>
          </div>
        </div>

        {/* Plan status badge */}
        {plan && (
          <span
            className={`text-xs font-medium px-2.5 py-1 rounded-full ${
              planStatus === 'followed'
                ? 'bg-emerald-500/20 text-emerald-400'
                : planStatus === 'partial'
                ? 'bg-amber-500/20 text-amber-400'
                : 'bg-red-500/20 text-red-400'
            }`}
          >
            {planStatus === 'followed'
              ? 'Plan Followed'
              : planStatus === 'partial'
              ? 'Partially Followed'
              : 'Plan Missed'}
          </span>
        )}
      </div>

      {/* Correlation insight */}
      {correlation && (
        <div
          className={`rounded-lg border px-4 py-3 ${correlation.bg}`}
        >
          <p className={`text-sm font-medium ${correlation.color}`}>
            {correlation.text}
          </p>
        </div>
      )}

      {/* PnL Stats */}
      {dayTrades.length > 0 ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {/* Total PnL */}
            <div className="rounded-lg bg-slate-800/50 border border-slate-700/30 p-3">
              <p className="text-xs text-slate-400 mb-1">Total PnL</p>
              <p
                className={`text-lg font-bold ${
                  stats.totalPnl > 0
                    ? 'text-emerald-400'
                    : stats.totalPnl < 0
                    ? 'text-red-400'
                    : 'text-slate-300'
                }`}
              >
                {stats.totalPnl >= 0 ? '+' : ''}${stats.totalPnl.toFixed(2)}
              </p>
            </div>

            {/* Trade Count */}
            <div className="rounded-lg bg-slate-800/50 border border-slate-700/30 p-3">
              <p className="text-xs text-slate-400 mb-1">Trades</p>
              <p className="text-lg font-bold text-white">
                {dayTrades.length}
              </p>
            </div>

            {/* Win Rate */}
            <div className="rounded-lg bg-slate-800/50 border border-slate-700/30 p-3">
              <p className="text-xs text-slate-400 mb-1">Win Rate</p>
              <p className="text-lg font-bold text-white">
                {stats.winRate.toFixed(0)}%
              </p>
            </div>

            {/* W/L */}
            <div className="rounded-lg bg-slate-800/50 border border-slate-700/30 p-3">
              <p className="text-xs text-slate-400 mb-1">W / L / BE</p>
              <p className="text-lg font-bold">
                <span className="text-emerald-400">{stats.wins.length}</span>
                <span className="text-slate-500"> / </span>
                <span className="text-red-400">{stats.losses.length}</span>
                <span className="text-slate-500"> / </span>
                <span className="text-slate-400">{stats.breakeven.length}</span>
              </p>
            </div>
          </div>

          {/* Trade list */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-slate-300">Trades</h4>
            <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
              {dayTrades.map((trade) => (
                <div
                  key={trade.id}
                  onClick={() => setSelectedTrade(trade)}
                  className="flex items-center justify-between rounded-lg bg-slate-800/30 border border-slate-700/20 px-3 py-2.5 cursor-pointer hover:bg-slate-700/40 hover:border-slate-600/40 transition-all"
                >
                  <div className="flex items-center gap-3">
                    {/* PnL indicator */}
                    <div
                      className={`p-1 rounded ${
                        trade.pnl > 0
                          ? 'bg-emerald-500/10'
                          : trade.pnl < 0
                          ? 'bg-red-500/10'
                          : 'bg-slate-700/50'
                      }`}
                    >
                      {trade.pnl > 0 ? (
                        <ArrowUpRight size={14} className="text-emerald-400" />
                      ) : trade.pnl < 0 ? (
                        <ArrowDownRight size={14} className="text-red-400" />
                      ) : (
                        <Minus size={14} className="text-slate-400" />
                      )}
                    </div>

                    <div>
                      <p className="text-sm font-medium text-white">
                        {trade.symbol}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-slate-500">
                          {trade.session}
                        </span>
                        <span className="text-xs text-slate-600">•</span>
                        <span className="text-xs text-slate-500">
                          {trade.assetType}
                        </span>
                        {trade.tags && trade.tags.length > 0 && (
                          <>
                            <span className="text-xs text-slate-600">•</span>
                            <span className="text-xs text-slate-500">
                              {trade.tags.slice(0, 2).join(', ')}
                              {trade.tags.length > 2 && ` +${trade.tags.length - 2}`}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <p
                    className={`text-sm font-semibold ${
                      trade.pnl > 0
                        ? 'text-emerald-400'
                        : trade.pnl < 0
                        ? 'text-red-400'
                        : 'text-slate-400'
                    }`}
                  >
                    {trade.pnl >= 0 ? '+' : ''}${trade.pnl.toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="text-center py-6">
          <BarChart3 size={32} className="text-slate-600 mx-auto mb-2" />
          <p className="text-sm text-slate-400">No trades on this day</p>
        </div>
      )}

      {/* Plan items (compact view) */}
      {plan && (
        <div className="space-y-2 border-t border-slate-700/30 pt-4">
          <h4 className="text-sm font-medium text-slate-300">Plan Items</h4>
          <div className="space-y-1.5">
            {plan.items.map((item) => (
              <div key={item.id} className="flex items-center gap-2.5 py-0.5">
                {item.completed ? (
                  <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                ) : (
                  <Circle size={14} className="text-slate-500 shrink-0" />
                )}
                <span
                  className={`text-sm ${
                    item.completed
                      ? 'text-slate-400 line-through'
                      : 'text-white'
                  }`}
                >
                  {item.text}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Trade Detail Modal */}
      <Modal
        isOpen={!!selectedTrade}
        onClose={() => setSelectedTrade(null)}
        title={selectedTrade ? `${selectedTrade.symbol} Trade` : 'Trade Details'}
        size="lg"
      >
        {selectedTrade && <TradeDetail trade={selectedTrade} />}
      </Modal>
    </div>
  );
}
