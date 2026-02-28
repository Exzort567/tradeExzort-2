// ============================================
// ADD NEW TRADE PAGE
// With Pre-Trade Discipline Checklist Gate
// ============================================

'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useAccountContext } from '@/contexts/AccountContext';
import { useTrades } from '@/hooks/useTrades';
import { useDailyPlans } from '@/hooks/useDailyPlans';
import { useAccountMetrics } from '@/hooks/useAccountMetrics';
import { TradeForm } from '@/components/trades/TradeForm';
import { PreTradeChecklist } from '@/components/trades/PreTradeChecklist';
import { TradeFormData, ChallengeAccount, FundedAccount } from '@/types';
import { ArrowLeft, Shield } from 'lucide-react';
import Link from 'next/link';

// LocalStorage key for discipline gate preference
const LS_DISCIPLINE_GATE_KEY = 'discipline-gate-enabled';

function isDisciplineGateEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const val = localStorage.getItem(LS_DISCIPLINE_GATE_KEY);
    return val !== 'false'; // enabled by default
  } catch {
    return true;
  }
}

export default function NewTradePage() {
  const { user } = useAuth();
  const { selectedAccount } = useAccountContext();
  const { allTrades, addTrade } = useTrades(user?.id || null);
  const { plans, getPlanByDate } = useDailyPlans(user?.id || null);
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [disciplineCleared, setDisciplineCleared] = useState(!isDisciplineGateEnabled());
  const [gateEnabled, setGateEnabled] = useState(isDisciplineGateEnabled());

  // Today's data
  const today = new Date().toISOString().split('T')[0];
  const todayPlan = getPlanByDate(today);
  const todayTrades = useMemo(() => {
    return allTrades.filter((t) => t.tradeDate.split('T')[0] === today);
  }, [allTrades, today]);

  // Account balance for 1% calculation — derived from trades (same as dashboard)
  const accountMetrics = useAccountMetrics(selectedAccount, allTrades);
  const accountBalance = useMemo(() => {
    if (accountMetrics) return accountMetrics.currentBalance;
    if (!selectedAccount) return undefined;
    return selectedAccount.balance;
  }, [accountMetrics, selectedAccount]);

  const handleSubmit = async (data: TradeFormData) => {
    setIsSubmitting(true);
    const trade = await addTrade(data);
    setIsSubmitting(false);

    if (trade) {
      router.push('/trades');
    }
  };

  const handleCancel = () => {
    router.back();
  };

  const toggleGate = () => {
    const newValue = !gateEnabled;
    setGateEnabled(newValue);
    localStorage.setItem(LS_DISCIPLINE_GATE_KEY, String(newValue));
    if (!newValue) {
      setDisciplineCleared(true);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fadeIn">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/trades"
            className="p-2 rounded-lg hover:bg-slate-700/50 transition-colors text-slate-300"
          >
            <ArrowLeft size={24} />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-white">Add Trade</h1>
            <p className="text-slate-400 mt-1">
              {disciplineCleared
                ? 'Record a new trade in your journal'
                : 'Complete the discipline check first'}
            </p>
          </div>
        </div>
        {/* Gate toggle */}
        <button
          onClick={toggleGate}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
            gateEnabled
              ? 'bg-blue-500/10 text-blue-400 ring-1 ring-blue-500/20 hover:bg-blue-500/20'
              : 'bg-slate-700/30 text-slate-500 ring-1 ring-slate-600/20 hover:bg-slate-700/50'
          }`}
          title={gateEnabled ? 'Discipline gate is ON' : 'Discipline gate is OFF'}
        >
          <Shield size={14} />
          {gateEnabled ? 'Gate ON' : 'Gate OFF'}
        </button>
      </div>

      {/* Discipline Gate OR Trade Form */}
      {!disciplineCleared ? (
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-8 shadow-2xl">
          <PreTradeChecklist
            todayTrades={todayTrades}
            todayPlan={todayPlan}
            accountBalance={accountBalance}
            onProceed={() => setDisciplineCleared(true)}
            onCancel={handleCancel}
          />
        </div>
      ) : (
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-8 shadow-2xl">
          <TradeForm
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isSubmitting={isSubmitting}
          />
        </div>
      )}
    </div>
  );
}
