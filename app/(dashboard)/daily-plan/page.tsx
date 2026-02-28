// ============================================
// DAILY PLAN PAGE
// Enhanced with Challenge Progress + Discipline Score
// ============================================

'use client';

import { useState, useCallback, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useAccountContext } from '@/contexts/AccountContext';
import { useDailyPlans } from '@/hooks/useDailyPlans';
import { useTrades } from '@/hooks/useTrades';
import { DailyPlanForm } from '@/components/daily-plan/DailyPlanForm';
import { ContributionGrid } from '@/components/daily-plan/ContributionGrid';
import { PlanHistory } from '@/components/daily-plan/PlanHistory';
import { DayTradeSummary } from '@/components/daily-plan/DayTradeSummary';
import { ChallengeProgress } from '@/components/daily-plan/ChallengeProgress';
import { DisciplineScore } from '@/components/daily-plan/DisciplineScore';
import { PlanItem, Trade } from '@/types';
import { ClipboardCheck } from 'lucide-react';

export default function DailyPlanPage() {
  const { user } = useAuth();
  const { selectedAccount } = useAccountContext();
  const {
    plans,
    loading,
    savePlan,
    getPlanByDate,
  } = useDailyPlans(user?.id || null);
  const { allTrades, loading: tradesLoading } = useTrades(user?.id || null);

  // Default to today's date
  const today = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const [saving, setSaving] = useState(false);

  const selectedPlan = getPlanByDate(selectedDate);

  // Trades for the selected day (for discipline score)
  const selectedDayTrades = useMemo(() => {
    const dateStr = selectedDate.split('T')[0];
    return allTrades.filter((t: Trade) => t.tradeDate.split('T')[0] === dateStr);
  }, [allTrades, selectedDate]);

  const handleDayClick = useCallback((date: string) => {
    setSelectedDate(date);
  }, []);

  const handleSave = useCallback(
    async (items: PlanItem[], notes?: string) => {
      setSaving(true);
      await savePlan({
        date: selectedDate,
        items,
        notes,
      });
      setSaving(false);
    },
    [selectedDate, savePlan]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-500/10 ring-1 ring-blue-500/20">
              <ClipboardCheck size={24} className="text-blue-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Daily Plan</h1>
              <p className="text-sm text-slate-400 mt-0.5">
                Set your trading goals and track your discipline
              </p>
            </div>
          </div>
        </div>

        {/* Date picker */}
        <div>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="input-field text-sm px-4 py-2.5"
          />
        </div>
      </div>

      {/* Challenge Progress Tracker (only shows for challenge accounts) */}
      <ChallengeProgress
        account={selectedAccount}
        trades={allTrades}
        plans={plans}
      />

      {/* Day Trade Summary - shows trades + PnL for selected day */}
      <DayTradeSummary
        date={selectedDate}
        trades={allTrades}
        plan={selectedPlan}
      />

      {/* Discipline Score for selected day */}
      <DisciplineScore
        trades={selectedDayTrades}
        plan={selectedPlan}
      />

      {/* Main content: Plan Form + History side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Plan Form */}
        <DailyPlanForm
          existingPlan={selectedPlan}
          selectedDate={selectedDate}
          onSave={handleSave}
          saving={saving}
        />

        {/* Plan History */}
        <PlanHistory
          plans={plans}
          onDayClick={handleDayClick}
          selectedDate={selectedDate}
        />
      </div>

      {/* Daily Notes (read-only view of selected day's notes) */}
      {selectedPlan?.notes && (
        <div className="card p-6 space-y-3">
          <h3 className="text-lg font-semibold text-white">Daily Notes</h3>
          <p className="text-sm text-slate-300 whitespace-pre-wrap bg-slate-800/50 border border-slate-700/30 rounded-lg p-4">
            {selectedPlan.notes}
          </p>
        </div>
      )}

      {/* Plan Discipline - Contribution Grid */}
      <ContributionGrid
        plans={plans}
        trades={allTrades}
        onDayClick={handleDayClick}
        selectedDate={selectedDate}
      />
    </div>
  );
}
