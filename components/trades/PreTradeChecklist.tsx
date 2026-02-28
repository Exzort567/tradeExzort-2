// ============================================
// PRE-TRADE DISCIPLINE CHECKLIST
// Forces the trader to pause and confirm discipline before every trade
// ============================================

'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Shield,
  AlertTriangle,
  CheckCircle2,
  Circle,
  Brain,
  Target,
  TrendingDown,
  Flame,
  Lock,
  ArrowRight,
  XCircle,
  Clock,
} from 'lucide-react';
import { Trade, DailyPlan } from '@/types';

interface PreTradeChecklistProps {
  todayTrades: Trade[];
  todayPlan?: DailyPlan | null;
  accountBalance?: number;
  maxDailyTrades?: number; // configurable, default 3
  onProceed: () => void;
  onCancel: () => void;
}

interface ChecklistItem {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  required: boolean;
  category: 'setup' | 'risk' | 'mental';
}

const CHECKLIST_ITEMS: ChecklistItem[] = [
  {
    id: 'a_plus_setup',
    label: 'This is an A+ Setup',
    description: 'I see clear confluences and this meets my criteria for a high-probability trade',
    icon: <Target size={18} className="text-blue-400" />,
    required: true,
    category: 'setup',
  },
  {
    id: 'risk_1_percent',
    label: 'Risk is 1% or less',
    description: 'My position size is calculated and I am not risking more than 1% of my account',
    icon: <Shield size={18} className="text-emerald-400" />,
    required: true,
    category: 'risk',
  },
  {
    id: 'stop_loss_set',
    label: 'Stop loss is placed',
    description: 'My stop loss is at a logical level and I will NOT move it further away',
    icon: <TrendingDown size={18} className="text-red-400" />,
    required: true,
    category: 'risk',
  },
  {
    id: 'not_revenge',
    label: 'This is NOT a revenge trade',
    description: 'I am not trading to recover a previous loss — I am calm and following my plan',
    icon: <Flame size={18} className="text-orange-400" />,
    required: true,
    category: 'mental',
  },
  {
    id: 'reviewed_plan',
    label: 'I reviewed my daily plan',
    description: 'I checked my plan items and this trade aligns with my rules for today',
    icon: <Brain size={18} className="text-purple-400" />,
    required: true,
    category: 'mental',
  },
  {
    id: 'calm_state',
    label: 'I am in a calm mental state',
    description: 'I am not feeling greedy, anxious, frustrated, or impulsive right now',
    icon: <Clock size={18} className="text-cyan-400" />,
    required: true,
    category: 'mental',
  },
];

// LS key for max daily trades setting
const LS_MAX_TRADES_KEY = 'discipline-max-daily-trades';

function getMaxDailyTrades(): number {
  if (typeof window === 'undefined') return 3;
  try {
    const val = localStorage.getItem(LS_MAX_TRADES_KEY);
    return val ? parseInt(val, 10) : 3;
  } catch {
    return 3;
  }
}

export function PreTradeChecklist({
  todayTrades,
  todayPlan,
  accountBalance,
  maxDailyTrades: maxDailyTradesProp,
  onProceed,
  onCancel,
}: PreTradeChecklistProps) {
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());
  const [maxTrades, setMaxTrades] = useState(maxDailyTradesProp ?? getMaxDailyTrades());
  const [showOverrideWarning, setShowOverrideWarning] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);

  const todayTradeCount = todayTrades.length;
  const todayPnL = todayTrades.reduce((sum, t) => sum + t.pnl, 0);
  const isOverTrading = todayTradeCount >= maxTrades;
  const riskAmount = accountBalance ? accountBalance * 0.01 : null;

  // Plan adherence
  const planStatus = useMemo(() => {
    if (!todayPlan) return { hasplan: false, followed: false, checkedCount: 0, totalCount: 0 };
    const checkedCount = todayPlan.items.filter((i) => i.completed).length;
    return {
      hasplan: true,
      followed: todayPlan.allCompleted,
      checkedCount,
      totalCount: todayPlan.items.length,
    };
  }, [todayPlan]);

  const allRequiredChecked = CHECKLIST_ITEMS.filter((i) => i.required).every((i) =>
    checkedItems.has(i.id)
  );

  const canProceed = allRequiredChecked && (!isOverTrading || acknowledged);

  const toggleItem = (id: string) => {
    setCheckedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleProceed = () => {
    if (isOverTrading && !acknowledged) {
      setShowOverrideWarning(true);
      return;
    }
    if (canProceed) {
      onProceed();
    }
  };

  // Save max trades setting
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(LS_MAX_TRADES_KEY, String(maxTrades));
    }
  }, [maxTrades]);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-blue-500/10 ring-1 ring-blue-500/20 mb-2">
          <Shield size={32} className="text-blue-400" />
        </div>
        <h2 className="text-2xl font-bold text-white">Discipline Checkpoint</h2>
        <p className="text-slate-400 text-sm max-w-md mx-auto">
          Pause. Breathe. Confirm every item before entering this trade.
          <br />
          <span className="text-slate-500 italic">&quot;The goal is not to make money. The goal is to trade well.&quot;</span>
        </p>
      </div>

      {/* Overtrading Alert */}
      {isOverTrading && (
        <div className="rounded-xl border-2 border-red-500/40 bg-red-500/10 p-4 space-y-3">
          <div className="flex items-center gap-3">
            <AlertTriangle size={24} className="text-red-400 shrink-0" />
            <div>
              <p className="text-red-400 font-bold text-lg">OVERTRADING WARNING</p>
              <p className="text-red-300/80 text-sm">
                You&apos;ve already taken <span className="font-bold text-white">{todayTradeCount} trades</span> today.
                Your daily limit is <span className="font-bold text-white">{maxTrades}</span>.
              </p>
            </div>
          </div>
          <div className="bg-red-500/10 rounded-lg p-3 border border-red-500/20">
            <p className="text-red-300 text-sm">
              💭 Remember: Last time you overtraded, you went from $49k back to $47.5k.
              Is this trade really worth it?
            </p>
          </div>
          {!acknowledged && (
            <button
              onClick={() => setAcknowledged(true)}
              className="w-full py-2 px-4 rounded-lg text-sm font-medium border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors"
            >
              I understand the risk — I still want to proceed
            </button>
          )}
          {acknowledged && (
            <p className="text-amber-400 text-xs text-center">
              ⚠️ Override acknowledged. Complete the checklist below.
            </p>
          )}
        </div>
      )}

      {/* Today's Status Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Trade count */}
        <div className={`rounded-lg p-3 border ${
          isOverTrading 
            ? 'bg-red-500/10 border-red-500/30' 
            : 'bg-slate-800/50 border-slate-700/30'
        }`}>
          <p className="text-xs text-slate-400">Trades Today</p>
          <p className={`text-lg font-bold ${isOverTrading ? 'text-red-400' : 'text-white'}`}>
            {todayTradeCount} / {maxTrades}
          </p>
        </div>

        {/* Today's PnL */}
        <div className="rounded-lg bg-slate-800/50 border border-slate-700/30 p-3">
          <p className="text-xs text-slate-400">Today&apos;s P&amp;L</p>
          <p className={`text-lg font-bold ${
            todayPnL > 0 ? 'text-emerald-400' : todayPnL < 0 ? 'text-red-400' : 'text-slate-300'
          }`}>
            {todayPnL >= 0 ? '+' : ''}${todayPnL.toFixed(2)}
          </p>
        </div>

        {/* 1% Risk amount */}
        {riskAmount && (
          <div className="rounded-lg bg-slate-800/50 border border-slate-700/30 p-3">
            <p className="text-xs text-slate-400">1% Risk</p>
            <p className="text-lg font-bold text-blue-400">${riskAmount.toFixed(2)}</p>
          </div>
        )}

        {/* Plan status */}
        <div className={`rounded-lg p-3 border ${
          planStatus.followed 
            ? 'bg-emerald-500/10 border-emerald-500/30' 
            : planStatus.hasplan 
            ? 'bg-amber-500/10 border-amber-500/30'
            : 'bg-slate-800/50 border-slate-700/30'
        }`}>
          <p className="text-xs text-slate-400">Daily Plan</p>
          <p className={`text-lg font-bold ${
            planStatus.followed ? 'text-emerald-400' : planStatus.hasplan ? 'text-amber-400' : 'text-slate-500'
          }`}>
            {planStatus.hasplan
              ? `${planStatus.checkedCount}/${planStatus.totalCount}`
              : 'No plan'}
          </p>
        </div>
      </div>

      {/* Checklist */}
      <div className="space-y-2">
        {CHECKLIST_ITEMS.map((item) => {
          const isChecked = checkedItems.has(item.id);
          return (
            <button
              key={item.id}
              onClick={() => toggleItem(item.id)}
              className={`w-full flex items-start gap-3 p-4 rounded-xl border transition-all duration-200 text-left ${
                isChecked
                  ? 'bg-emerald-500/10 border-emerald-500/30'
                  : 'bg-slate-800/30 border-slate-700/40 hover:border-slate-600/50 hover:bg-slate-800/50'
              }`}
            >
              <div className="shrink-0 mt-0.5">
                {isChecked ? (
                  <CheckCircle2 size={22} className="text-emerald-400" />
                ) : (
                  <Circle size={22} className="text-slate-500" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  {item.icon}
                  <span className={`font-medium ${isChecked ? 'text-emerald-300' : 'text-white'}`}>
                    {item.label}
                  </span>
                  {item.required && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-500/20 text-red-400 font-medium">
                      Required
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-1">{item.description}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Max daily trades setting */}
      <div className="flex items-center justify-between px-4 py-3 rounded-lg bg-slate-800/30 border border-slate-700/30">
        <div className="flex items-center gap-2">
          <Lock size={14} className="text-slate-400" />
          <span className="text-xs text-slate-400">Max daily trades:</span>
        </div>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              onClick={() => setMaxTrades(n)}
              className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                maxTrades === n
                  ? 'bg-blue-500/20 text-blue-400 ring-1 ring-blue-500/30'
                  : 'bg-slate-700/30 text-slate-400 hover:bg-slate-700/50'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-2">
        <button
          onClick={onCancel}
          className="flex-1 py-3 px-4 rounded-xl text-sm font-medium border border-slate-700 text-slate-300 hover:bg-slate-800 transition-colors"
        >
          Walk Away
        </button>
        <button
          onClick={handleProceed}
          disabled={!canProceed}
          className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all duration-200 ${
            canProceed
              ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-500/25'
              : 'bg-slate-700/50 text-slate-500 cursor-not-allowed'
          }`}
        >
          {canProceed ? (
            <>
              <CheckCircle2 size={18} />
              Proceed to Trade
              <ArrowRight size={16} />
            </>
          ) : (
            <>
              <Lock size={18} />
              Complete All Items
            </>
          )}
        </button>
      </div>

      {/* Bottom reminder */}
      <p className="text-center text-xs text-slate-600 italic">
        Discipline is choosing between what you want now and what you want most.
      </p>
    </div>
  );
}
