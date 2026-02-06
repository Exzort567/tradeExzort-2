// ============================================
// PNL CALENDAR COMPONENT
// ============================================

'use client';

import { useState } from 'react';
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

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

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

  return (
    <div className="space-y-6">
      {/* Calendar Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-200">
            {format(currentDate, 'MMMM yyyy')}
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            {tradingDays} trading days • {profitableDays} profitable
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={goToToday}
            className="btn-secondary text-sm py-2 px-4"
          >
            Today
          </button>
          <div className="flex items-center">
            <button
              onClick={goToPreviousMonth}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={goToNextMonth}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Monthly Summary */}
      <div className="glass-card p-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-600">
            Monthly P&L
          </span>
          <span
            className={`text-xl font-bold ${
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
      <div className="glass-card p-4">
        {/* Weekday Headers */}
        <div className="calendar-grid mb-2">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              className="text-center text-sm font-medium text-gray-500 py-2"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="calendar-grid">
          {/* Empty cells for days before month starts */}
          {Array.from({ length: startingDayOfWeek }).map((_, i) => (
            <div key={`empty-${i}`} className="calendar-day no-trades opacity-30" />
          ))}

          {/* Actual calendar days */}
          {calendarDays.map((day) => {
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
                  isTodayDate ? 'ring-2 ring-[var(--primary)]' : ''
                }`}
              >
                <span
                  className={`text-xs mb-0.5 ${
                    isTodayDate ? 'font-bold text-[var(--primary)]' : ''
                  }`}
                >
                  {format(dayDate, 'd')}
                </span>
                {hasTrades && (
                  <>
                    <span
                      className={`text-[10px] font-semibold ${
                        isProfit ? 'pnl-positive' : isLoss ? 'pnl-negative' : ''
                      }`}
                    >
                      {formatPnL(day.pnl)}
                    </span>
                    <span className="text-[9px] text-gray-400">
                      {day.trades.length} trade{day.trades.length > 1 ? 's' : ''}
                    </span>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 text-sm text-gray-500">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-green-200 border border-green-300" />
          <span>Profit</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-red-200 border border-red-300" />
          <span>Loss</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-white border border-gray-200" />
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
