// ============================================
// PLAN HISTORY COMPONENT
// ============================================

'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, CheckCircle2, Circle, XCircle, Calendar } from 'lucide-react';
import { DailyPlan } from '@/types';

interface PlanHistoryProps {
  plans: DailyPlan[];
  onDayClick?: (date: string) => void;
  selectedDate?: string;
}

export function PlanHistory({ plans, onDayClick, selectedDate }: PlanHistoryProps) {
  const [expandedPlan, setExpandedPlan] = useState<string | null>(null);

  const toggleExpand = (planId: string) => {
    setExpandedPlan((prev) => (prev === planId ? null : planId));
  };

  if (plans.length === 0) {
    return (
      <div className="card p-6 text-center">
        <Calendar size={40} className="text-slate-600 mx-auto mb-3" />
        <p className="text-slate-400 text-sm">No plan history yet.</p>
        <p className="text-slate-500 text-xs mt-1">
          Start creating daily plans to see your history here.
        </p>
      </div>
    );
  }

  return (
    <div className="card p-6 space-y-4">
      <h3 className="text-lg font-semibold text-white">Plan History</h3>

      <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1 custom-scrollbar">
        {plans.map((plan) => {
          const isExpanded = expandedPlan === plan.id;
          const isSelected = plan.date === selectedDate;
          const checkedCount = plan.items.filter((i) => i.completed).length;
          const totalCount = plan.items.length;

          return (
            <div
              key={plan.id}
              className={`rounded-lg border transition-all duration-200 ${
                isSelected
                  ? 'border-blue-500/40 bg-blue-500/5'
                  : plan.allCompleted
                  ? 'border-emerald-500/20 bg-emerald-500/5'
                  : 'border-slate-700/50 bg-slate-800/30'
              }`}
            >
              {/* Plan header */}
              <button
                onClick={() => {
                  toggleExpand(plan.id);
                  onDayClick?.(plan.date);
                }}
                className="w-full flex items-center justify-between p-3 text-left"
              >
                <div className="flex items-center gap-3">
                  {/* Status icon */}
                  {plan.allCompleted ? (
                    <CheckCircle2
                      size={20}
                      className="text-emerald-400 shrink-0"
                    />
                  ) : checkedCount > 0 ? (
                    <Circle
                      size={20}
                      className="text-amber-400 shrink-0"
                    />
                  ) : (
                    <XCircle
                      size={20}
                      className="text-slate-500 shrink-0"
                    />
                  )}

                  <div>
                    <p className="text-sm font-medium text-white">
                      {new Date(plan.date + 'T00:00:00').toLocaleDateString(
                        'en-US',
                        {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        }
                      )}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {checkedCount}/{totalCount} items completed
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {/* Completion badge */}
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      plan.allCompleted
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : checkedCount > 0
                        ? 'bg-amber-500/20 text-amber-400'
                        : 'bg-slate-700/50 text-slate-500'
                    }`}
                  >
                    {plan.allCompleted
                      ? 'Followed'
                      : checkedCount > 0
                      ? 'Partial'
                      : 'Missed'}
                  </span>
                  {isExpanded ? (
                    <ChevronUp size={16} className="text-slate-400" />
                  ) : (
                    <ChevronDown size={16} className="text-slate-400" />
                  )}
                </div>
              </button>

              {/* Expanded plan items */}
              {isExpanded && (
                <div className="px-3 pb-3 pt-0 border-t border-slate-700/30">
                  <div className="space-y-1.5 mt-2">
                    {plan.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-2.5 py-1"
                      >
                        {item.completed ? (
                          <CheckCircle2
                            size={16}
                            className="text-emerald-400 shrink-0"
                          />
                        ) : (
                          <Circle
                            size={16}
                            className="text-slate-500 shrink-0"
                          />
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
            </div>
          );
        })}
      </div>
    </div>
  );
}
