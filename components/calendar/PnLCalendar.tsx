// ============================================
// PNL CALENDAR COMPONENT
// ============================================

'use client';

import { useState, useMemo } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, addMonths, subMonths, isSameMonth, isToday } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CalendarDay, Trade } from '@/types';
import { useCalendarData } from '@/hooks/useAnalytics';
import { Modal } from '@/components/ui/Modal';
import { TradeDetail } from '@/components/trades/TradeDetail';

interface PnLCalendarProps {
  trades: Trade[];
  onViewTrade: (trade: Trade) => void;
  onEditTrade: (trade: Trade) => void;
  onDeleteTrade: (trade: Trade) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', ''];

export function PnLCalendar({
  trades,
  onViewTrade,
  onEditTrade,
  onDeleteTrade,
}: PnLCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<CalendarDay | null>(null);
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const { calendarDays, monthlyTotal, tradingDays, profitableDays } =
    useCalendarData(trades, year, month);

  const firstDayOfMonth = startOfMonth(currentDate);
  const startingDayOfWeek = getDay(firstDayOfMonth);

  const goToPreviousMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const goToNextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const goToToday = () => setCurrentDate(new Date());

  const formatPnL = (pnl: number) => {
    const prefix = pnl > 0 ? '+' : '';
    return `${prefix}$${Math.abs(pnl).toFixed(0)}`;
  };

  const handleDayClick = (day: CalendarDay) => {
    if (day.trades.length > 0) {
      setSelectedDay(day);
    }
  };

  const handleTradeClick = (trade: Trade) => {
    setSelectedTrade(trade);
    setSelectedDay(null);
  };

  const closeModals = () => {
    setSelectedDay(null);
    setSelectedTrade(null);
  };

  // Build weekly rows for the calendar
  const weeklyRows = useMemo(() => {
    type CellType = { type: 'empty' } | { type: 'day'; day: CalendarDay };
    const cells: CellType[] = [];

    // Add empty cells for days before month starts
    for (let i = 0; i < startingDayOfWeek; i++) {
      cells.push({ type: 'empty' });
    }

    // Add actual calendar days
    for (const day of calendarDays) {
      cells.push({ type: 'day', day });
    }

    // Pad the last week with empty cells
    while (cells.length % 7 !== 0) {
      cells.push({ type: 'empty' });
    }

    // Split into weeks of 7
    const weeks: { cells: CellType[]; weeklyPnL: number; hasTrades: boolean }[] = [];
    for (let i = 0; i < cells.length; i += 7) {
      const weekCells = cells.slice(i, i + 7);
      let weeklyPnL = 0;
      let hasTrades = false;
      for (const cell of weekCells) {
        if (cell.type === 'day' && cell.day.trades.length > 0) {
          weeklyPnL += cell.day.pnl;
          hasTrades = true;
        }
      }
      weeks.push({ cells: weekCells, weeklyPnL, hasTrades });
    }

    return weeks;
  }, [calendarDays, startingDayOfWeek]);

  return (
    <div className="space-y-4">
      {/* Calendar Header + Monthly Summary */}
      <div className="glass-card p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <button
                onClick={goToPreviousMonth}
                className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={goToToday}
                className="px-3 py-1 rounded-lg text-sm font-semibold text-white hover:bg-slate-700 transition-colors"
              >
                {format(currentDate, 'MMMM yyyy')}
              </button>
              <button
                onClick={goToNextMonth}
                className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
              >
                <ChevronRight size={18} />
              </button>
            </div>
            <span className="text-xs text-slate-500 hidden sm:inline">
              {tradingDays} days &middot; {profitableDays} profitable
            </span>
          </div>
          <span
            className={`text-lg font-bold ${
              monthlyTotal > 0
                ? 'pnl-positive'
                : monthlyTotal < 0
                ? 'pnl-negative'
                : 'pnl-neutral'
            }`}
          >
            {formatPnL(monthlyTotal)}
          </span>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="glass-card p-3 sm:p-5">
        {/* Weekday Headers */}
        <div className="calendar-grid mb-1">
          {WEEKDAYS.map((day, i) => (
            <div
              key={day || 'weekly-header'}
              className={`text-center text-[11px] font-semibold text-slate-500 py-1.5 uppercase tracking-wider ${
                i === 7 ? 'w-[70px]' : ''
              }`}
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days - rendered week by week */}
        <div className="calendar-grid">
          {weeklyRows.map((week, weekIdx) => (
            <>
              {/* 7 day cells */}
              {week.cells.map((cell, cellIdx) => {
                if (cell.type === 'empty') {
                  return (
                    <div key={`empty-${weekIdx}-${cellIdx}`} className="calendar-day no-trades opacity-30" />
                  );
                }

                const day = cell.day;
                const dayDate = new Date(day.date);
                const hasTrades = day.trades.length > 0;
                const isProfit = day.pnl > 0;
                const isLoss = day.pnl < 0;
                const isTodayDate = isToday(dayDate);

                return (
                  <div
                    key={day.date}
                    onClick={() => handleDayClick(day)}
                    className={`calendar-day ${
                      hasTrades
                        ? isProfit
                          ? 'profit has-trades'
                          : isLoss
                          ? 'loss has-trades'
                          : 'no-trades'
                        : 'no-trades'
                    } ${hasTrades ? 'cursor-pointer' : 'cursor-default'} ${
                      isTodayDate ? 'ring-2 ring-blue-500 ring-offset-1 ring-offset-slate-900' : ''
                    }`}
                  >
                    <span
                      className={`text-[11px] leading-none font-medium ${
                        isTodayDate
                          ? 'text-blue-400 font-bold'
                          : hasTrades
                          ? 'text-slate-300'
                          : 'text-slate-500'
                      }`}
                    >
                      {format(dayDate, 'd')}
                    </span>
                    {hasTrades && (
                      <div className="mt-auto w-full">
                        <span
                          className={`text-sm font-bold block ${
                            isProfit ? 'text-emerald-400' : isLoss ? 'text-red-400' : 'text-slate-400'
                          }`}
                        >
                          {formatPnL(day.pnl)}
                        </span>
                        <span className="text-[10px] text-slate-500 block mt-0.5">
                          {day.trades.length} {day.trades.length > 1 ? 'Trades' : 'Trade'}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Weekly Total cell */}
              <div
                key={`week-total-${weekIdx}`}
                className={`flex flex-col items-center justify-center rounded-lg min-h-[80px] w-[70px] transition-all ${
                  week.hasTrades
                    ? week.weeklyPnL > 0
                      ? 'bg-emerald-500/10 border border-emerald-500/20'
                      : week.weeklyPnL < 0
                      ? 'bg-red-500/10 border border-red-500/20'
                      : 'bg-slate-800/50 border border-slate-700'
                    : 'bg-slate-800/30 border border-slate-700/50'
                }`}
              >
                {week.hasTrades ? (
                  <>
                    <span className="text-[9px] text-slate-500 uppercase font-semibold tracking-wider mb-1">Week</span>
                    <span
                      className={`text-sm font-bold ${
                        week.weeklyPnL > 0
                          ? 'text-emerald-400'
                          : week.weeklyPnL < 0
                          ? 'text-red-400'
                          : 'text-slate-400'
                      }`}
                    >
                      {formatPnL(week.weeklyPnL)}
                    </span>
                  </>
                ) : (
                  <span className="text-[9px] text-slate-600">—</span>
                )}
              </div>
            </>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <div className="w-3.5 h-3.5 rounded" style={{ background: 'linear-gradient(135deg, rgba(34,197,94,0.18), rgba(34,197,94,0.06))', border: '1px solid rgba(34,197,94,0.3)' }} />
          <span>Profit</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3.5 h-3.5 rounded" style={{ background: 'linear-gradient(135deg, rgba(239,68,68,0.18), rgba(239,68,68,0.06))', border: '1px solid rgba(239,68,68,0.3)' }} />
          <span>Loss</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3.5 h-3.5 rounded" style={{ background: 'rgb(22,33,52)', border: '1px solid rgb(40,55,78)' }} />
          <span>No trades</span>
        </div>
      </div>

      {/* Day Detail Modal */}
      <Modal
        isOpen={selectedDay !== null}
        onClose={closeModals}
        title={
          selectedDay
            ? `Trades on ${format(new Date(selectedDay.date), 'MMMM d, yyyy')}`
            : ''
        }
        size="md"
      >
        {selectedDay && (
          <div className="space-y-4">
            {/* Day Summary */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-gray-800/50">
              <span className="text-gray-300">Daily P&L</span>
              <span
                className={`text-xl font-bold ${
                  selectedDay.pnl > 0
                    ? 'pnl-positive'
                    : selectedDay.pnl < 0
                    ? 'pnl-negative'
                    : 'pnl-neutral'
                }`}
              >
                {formatPnL(selectedDay.pnl)}
              </span>
            </div>

            {/* Trades List */}
            <div className="space-y-2">
              {selectedDay.trades.map((trade) => (
                <div
                  key={trade.id}
                  onClick={() => handleTradeClick(trade)}
                  className="flex items-center justify-between p-4 rounded-xl border border-gray-700 hover:border-[var(--primary)]/50 hover:bg-[var(--primary)]/10 cursor-pointer transition-all"
                >
                  <div>
                    <p className="font-semibold text-white">{trade.symbol}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-gray-400">
                        {trade.assetType}
                      </span>
                      <span className="text-xs text-gray-500">•</span>
                      <span className="text-xs text-gray-400">
                        {trade.session}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`font-bold ${
                      trade.pnl > 0
                        ? 'pnl-positive'
                        : trade.pnl < 0
                        ? 'pnl-negative'
                        : 'pnl-neutral'
                    }`}
                  >
                    {formatPnL(trade.pnl)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      {/* Trade Detail Modal */}
      <Modal
        isOpen={selectedTrade !== null}
        onClose={closeModals}
        title="Trade Details"
        size="lg"
      >
        {selectedTrade && (
          <TradeDetail
            trade={selectedTrade}
            onEdit={() => {
              onEditTrade(selectedTrade);
              closeModals();
            }}
            onDelete={() => {
              onDeleteTrade(selectedTrade);
              closeModals();
            }}
          />
        )}
      </Modal>
    </div>
  );
}
