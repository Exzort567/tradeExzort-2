// ============================================
// CONTRIBUTION GRID COMPONENT (GitHub-style)
// ============================================

'use client';

import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DailyPlan, Trade } from '@/types';

interface ContributionGridProps {
  plans: DailyPlan[];
  trades?: Trade[];
  onDayClick?: (date: string) => void;
  selectedDate?: string;
}

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Helper to format date as YYYY-MM-DD without timezone issues
function formatLocalDate(y: number, m: number, d: number): string {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

export function ContributionGrid({
  plans,
  trades = [],
  onDayClick,
  selectedDate,
}: ContributionGridProps) {
  const [year, setYear] = useState(new Date().getFullYear());

  // Build contribution data map
  const contributionMap = useMemo(() => {
    const map = new Map<
      string,
      {
        hasPlan: boolean;
        allCompleted: boolean;
        completedCount: number;
        totalCount: number;
      }
    >();

    plans.forEach((plan) => {
      const completedCount = plan.items.filter((i) => i.completed).length;
      map.set(plan.date, {
        hasPlan: true,
        allCompleted: plan.allCompleted,
        completedCount,
        totalCount: plan.items.length,
      });
    });

    return map;
  }, [plans]);

  // Build trade PnL map by date
  const tradePnlMap = useMemo(() => {
    const map = new Map<string, { pnl: number; tradeCount: number }>();
    trades.forEach((trade) => {
      const date = trade.tradeDate.split('T')[0];
      const existing = map.get(date);
      if (existing) {
        existing.pnl += trade.pnl;
        existing.tradeCount += 1;
      } else {
        map.set(date, { pnl: trade.pnl, tradeCount: 1 });
      }
    });
    return map;
  }, [trades]);

  // Generate flat array of all cells: leading blanks + 365/366 days + trailing blanks
  const cells = useMemo(() => {
    const result: { date: string; month: number }[] = [];

    // Day of week for Jan 1 (0=Sun, 6=Sat)
    const jan1Dow = new Date(year, 0, 1).getDay();

    // Leading blank cells to align Jan 1 to the correct column
    for (let i = 0; i < jan1Dow; i++) {
      result.push({ date: '', month: -1 });
    }

    // All days of the year, month by month
    for (let m = 0; m < 12; m++) {
      const daysInMonth = new Date(year, m + 1, 0).getDate();
      for (let d = 1; d <= daysInMonth; d++) {
        result.push({ date: formatLocalDate(year, m, d), month: m });
      }
    }

    // Trailing blank cells to complete the last week (fill to multiple of 7)
    while (result.length % 7 !== 0) {
      result.push({ date: '', month: -1 });
    }

    return result;
  }, [year]);

  // Total number of columns (weeks)
  const totalWeeks = cells.length / 7;

  // Month label positions (which column each month starts at)
  const monthLabels = useMemo(() => {
    const labels: { month: string; col: number }[] = [];
    let lastMonth = -1;

    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];
      if (cell.month >= 0 && cell.month !== lastMonth) {
        const col = Math.floor(i / 7); // which week column
        labels.push({ month: MONTHS[cell.month], col });
        lastMonth = cell.month;
      }
    }

    return labels;
  }, [cells]);

  const getCellColor = (date: string) => {
    if (!date) return 'bg-transparent';

    const data = contributionMap.get(date);
    const isSelected = date === selectedDate;

    if (!data || !data.hasPlan) {
      return `bg-slate-700/50 ${isSelected ? 'ring-2 ring-blue-400' : ''}`;
    }

    if (data.allCompleted) {
      return `bg-emerald-500 ${isSelected ? 'ring-2 ring-blue-400' : ''}`;
    }

    if (data.completedCount > 0) {
      return `bg-emerald-800/60 ${isSelected ? 'ring-2 ring-blue-400' : ''}`;
    }

    return `bg-slate-700/80 ${isSelected ? 'ring-2 ring-blue-400' : ''}`;
  };

  const getTooltip = (date: string) => {
    if (!date) return '';
    const data = contributionMap.get(date);
    const formattedDate = new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    const tradeData = tradePnlMap.get(date);
    const pnlStr = tradeData
      ? ` | PnL: ${tradeData.pnl >= 0 ? '+' : ''}$${tradeData.pnl.toFixed(2)} (${tradeData.tradeCount} trade${tradeData.tradeCount !== 1 ? 's' : ''})`
      : '';

    if (!data) return `${formattedDate} — No plan${pnlStr}`;

    if (data.allCompleted) {
      return `${formattedDate} — All ${data.totalCount} items completed!${pnlStr}`;
    }

    return `${formattedDate} — ${data.completedCount}/${data.totalCount} completed${pnlStr}`;
  };

  // Stats
  const totalPlans = plans.filter((p) => p.date.startsWith(String(year))).length;
  const completedDays = plans.filter(
    (p) => p.date.startsWith(String(year)) && p.allCompleted
  ).length;

  return (
    <div className="card p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">Plan Discipline</h3>
          <p className="text-sm text-slate-400 mt-0.5">
            {completedDays} days fully followed out of {totalPlans} planned
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setYear((y) => y - 1)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/50 transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="text-sm font-medium text-white w-12 text-center">
            {year}
          </span>
          <button
            onClick={() => setYear((y) => y + 1)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/50 transition-colors"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="overflow-x-auto pb-2">
        <div style={{ width: 'max-content' }}>
          {/* Month labels row */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `28px repeat(${totalWeeks}, 13px)`,
              gap: '3px',
              marginBottom: '4px',
            }}
          >
            {/* Empty cell for weekday label column */}
            <div />
            {Array.from({ length: totalWeeks }, (_, weekIdx) => {
              const label = monthLabels.find((l) => l.col === weekIdx);
              return (
                <div
                  key={weekIdx}
                  className="text-[10px] text-slate-500 overflow-visible whitespace-nowrap"
                >
                  {label ? label.month : ''}
                </div>
              );
            })}
          </div>

          {/* Grid rows: 7 rows (Sun-Sat), each row has weekday label + cells */}
          {Array.from({ length: 7 }, (_, rowIdx) => (
            <div
              key={rowIdx}
              style={{
                display: 'grid',
                gridTemplateColumns: `28px repeat(${totalWeeks}, 13px)`,
                gap: '3px',
                marginBottom: rowIdx < 6 ? '3px' : '0',
              }}
            >
              {/* Weekday label */}
              <div className="text-[10px] text-slate-500 h-[13px] leading-[13px] flex items-center">
                {rowIdx % 2 === 1 ? WEEKDAYS[rowIdx] : ''}
              </div>

              {/* Day cells for this row */}
              {Array.from({ length: totalWeeks }, (_, colIdx) => {
                const cellIndex = colIdx * 7 + rowIdx;
                const cell = cells[cellIndex];
                const date = cell?.date || '';

                return (
                  <div
                    key={colIdx}
                    title={getTooltip(date)}
                    onClick={() => date && onDayClick?.(date)}
                    className={`w-[13px] h-[13px] rounded-sm cursor-pointer transition-all duration-150 hover:scale-125 hover:ring-1 hover:ring-white/30 ${getCellColor(
                      date
                    )}`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-end gap-3 text-xs text-slate-400">
        <span>Less</span>
        <div className="flex gap-1">
          <div className="w-[13px] h-[13px] rounded-sm bg-slate-700/50" title="No plan" />
          <div className="w-[13px] h-[13px] rounded-sm bg-slate-700/80" title="Plan not followed" />
          <div className="w-[13px] h-[13px] rounded-sm bg-emerald-800/60" title="Partially followed" />
          <div className="w-[13px] h-[13px] rounded-sm bg-emerald-500" title="Fully followed" />
        </div>
        <span>More</span>
      </div>
    </div>
  );
}
