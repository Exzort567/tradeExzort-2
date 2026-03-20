// ============================================
// TRADES LIST PAGE
// ============================================

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useAccountContext } from '@/contexts/AccountContext';
import { useTrades } from '@/hooks/useTrades';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { TradesTable } from '@/components/trades/TradesTable';
import { TradeDetail } from '@/components/trades/TradeDetail';
import { Modal } from '@/components/ui/Modal';
import { Trade } from '@/types';
import { Plus, LineChart } from 'lucide-react';
import { SessionDayAnalytics } from '@/components/trades/SessionDayAnalytics';

export default function TradesPage() {
  const { user } = useAuth();
  const { selectedAccountId, selectedAccount, setSelectedAccountId } = useAccountContext();
  const { trades, loading, deleteTrade } = useTrades(user?.id || null, selectedAccountId);
  const router = useRouter();
  const isSelectedAccountClosed = !!selectedAccount && selectedAccount.status !== 'active';

  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleView = (trade: Trade) => {
    setSelectedTrade(trade);
    setShowViewModal(true);
  };

  const handleEdit = (trade: Trade) => {
    router.push(`/trades/${trade.id}/edit`);
  };

  const handleDeleteClick = (trade: Trade) => {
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
    setShowViewModal(false);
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
    <div className="space-y-6 animate-fadeIn">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Trades</h1>
          <p className="text-slate-400 mt-1">
            {selectedAccount 
              ? `Showing trades for ${selectedAccount.name}`
              : 'Manage and review your trading history'
            }
          </p>
        </div>
        {isSelectedAccountClosed ? (
          <button
            type="button"
            disabled
            className="h-11 px-5 bg-slate-700/60 text-slate-400 font-semibold rounded-lg cursor-not-allowed inline-flex items-center gap-2"
            title="Cannot add new trades to passed or breached accounts"
          >
            <Plus size={20} />
            Add Trade
          </button>
        ) : (
          <Link href="/trades/new" className="h-11 px-5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-lg shadow-blue-900/20 inline-flex items-center gap-2">
            <Plus size={20} />
            Add Trade
          </Link>
        )}
      </div>

      {isSelectedAccountClosed && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-sm text-amber-300">
            You are viewing a closed account ({selectedAccount?.status}). Trade history is available, but new trades are disabled.
          </p>
          <button
            type="button"
            onClick={() => setSelectedAccountId(null)}
            className="h-9 px-3 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-sm font-medium transition-colors"
          >
            Switch to All Accounts
          </button>
        </div>
      )}

      {/* Session & Day Analytics */}
      {trades.length > 0 && (
        <SessionDayAnalytics trades={trades} />
      )}

      {/* Trades Table or Empty State */}
      {trades.length > 0 ? (
        <TradesTable
          trades={trades}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
        />
      ) : (
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-12 text-center shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center mx-auto mb-4">
            <LineChart className="text-blue-400" size={32} />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">
            No trades yet
          </h3>
          <p className="text-slate-400 mb-6">
            Start tracking your trades to build your journal.
          </p>
          {!isSelectedAccountClosed && (
            <Link href="/trades/new" className="h-11 px-5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-lg shadow-blue-900/20 inline-flex items-center gap-2">
              <Plus size={20} />
              Add Your First Trade
            </Link>
          )}
        </div>
      )}

      {/* View Trade Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={closeModals}
        title="Trade Details"
        size="lg"
      >
        {selectedTrade && (
          <TradeDetail
            trade={selectedTrade}
            onEdit={() => {
              closeModals();
              handleEdit(selectedTrade);
            }}
            onDelete={() => {
              setShowViewModal(false);
              setShowDeleteModal(true);
            }}
          />
        )}
      </Modal>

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
