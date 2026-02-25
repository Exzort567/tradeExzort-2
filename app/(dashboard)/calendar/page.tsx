// ============================================
// PNL CALENDAR PAGE
// ============================================

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useAccountContext } from '@/contexts/AccountContext';
import { useTrades } from '@/hooks/useTrades';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { PnLCalendar } from '@/components/calendar/PnLCalendar';
import { Modal } from '@/components/ui/Modal';
import { Trade } from '@/types';
import { Calendar as CalendarIcon } from 'lucide-react';

export default function CalendarPage() {
  const { user } = useAuth();
  const { selectedAccountId, selectedAccount } = useAccountContext();
  const { trades, loading, deleteTrade } = useTrades(user?.id || null, selectedAccountId);
  const router = useRouter();

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleViewTrade = (trade: Trade) => {
    // Trade detail is shown in calendar component modal
  };

  const handleEditTrade = (trade: Trade) => {
    router.push(`/trades/${trade.id}/edit`);
  };

  const handleDeleteTrade = (trade: Trade) => {
    setSelectedTrade(trade);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!selectedTrade) return;

    setDeleting(true);
    const success = await deleteTrade(selectedTrade.id);
    setDeleting(false);

    if (success) {
      setShowDeleteModal(false);
      setSelectedTrade(null);
    }
  };

  const closeModals = () => {
    setShowDeleteModal(false);
    setSelectedTrade(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">P&L Calendar</h1>
        <p className="text-slate-400 text-sm mt-0.5">
          {selectedAccount 
            ? `Viewing calendar for ${selectedAccount.name}`
            : 'Visualize your daily trading performance'
          }
        </p>
      </div>

      {/* Calendar or Empty State */}
      {trades.length > 0 ? (
        <PnLCalendar
          trades={trades}
          onViewTrade={handleViewTrade}
          onEditTrade={handleEditTrade}
          onDeleteTrade={handleDeleteTrade}
        />
      ) : (
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-12 text-center shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center mx-auto mb-4">
            <CalendarIcon className="text-blue-400" size={32} />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">
            No trades to display
          </h3>
          <p className="text-slate-400 mb-6">
            Start adding trades to see your daily P&L on the calendar.
          </p>
          <a href="/trades/new" className="h-11 px-5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-lg shadow-blue-900/20 inline-flex items-center justify-center">
            Add Your First Trade
          </a>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={closeModals}
        title="Delete Trade"
        size="sm"
      >
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-red-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">
            Are you sure?
          </h3>
          <p className="text-slate-400 mb-6">
            This will permanently delete the trade for{' '}
            <span className="font-semibold text-white">{selectedTrade?.symbol}</span>. This
            action cannot be undone.
          </p>
          <div className="flex gap-3">
            <button
              onClick={closeModals}
              className="flex-1 h-11 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-lg transition-all"
              disabled={deleting}
            >
              Cancel
            </button>
            <button
              onClick={confirmDelete}
              className="flex-1 h-11 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-all"
              disabled={deleting}
            >
              {deleting ? 'Deleting...' : 'Delete Trade'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
