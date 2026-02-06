// ============================================
// ACCOUNTS MANAGEMENT PAGE
// ============================================

'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useAccountContext } from '@/contexts/AccountContext';
import { useTrades } from '@/hooks/useTrades';
import { useAllAccountsMetrics } from '@/hooks/useAccountMetrics';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { AccountForm } from '@/components/accounts/AccountForm';
import { Modal } from '@/components/ui/Modal';
import { TradingAccount, AccountFormData } from '@/types';
import {
  Plus,
  Wallet,
  Building2,
  Trophy,
  User,
  Pencil,
  Trash2,
  TrendingUp,
  TrendingDown,
  Target,
  AlertTriangle,
  Eye,
  EyeOff,
} from 'lucide-react';

export default function AccountsPage() {
  const { user } = useAuth();
  const { accounts, loading, addAccount, editAccount, deleteAccount } = useAccountContext();
  const { trades, loading: tradesLoading } = useTrades(user?.id || null, null); // Get all trades
  const accountsMetrics = useAllAccountsMetrics(accounts, trades);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<TradingAccount | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hiddenBalances, setHiddenBalances] = useState<Set<string>>(new Set());
  
  // Load balance visibility preferences from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('hidden-account-balances');
    if (saved) {
      try {
        const hiddenIds = JSON.parse(saved);
        setHiddenBalances(new Set(hiddenIds));
      } catch (e) {
        // Invalid data, ignore
      }
    }
  }, []);
  
  // Toggle balance visibility for a specific account
  const toggleAccountBalance = (accountId: string) => {
    setHiddenBalances(prev => {
      const newSet = new Set(prev);
      if (newSet.has(accountId)) {
        newSet.delete(accountId);
      } else {
        newSet.add(accountId);
      }
      localStorage.setItem('hidden-account-balances', JSON.stringify([...newSet]));
      return newSet;
    });
  };

  const handleCreate = async (data: AccountFormData) => {
    setIsSubmitting(true);
    const result = await addAccount(data);
    setIsSubmitting(false);
    if (result) {
      setShowCreateModal(false);
    }
  };

  const handleEdit = async (data: AccountFormData) => {
    if (!selectedAccount) return;
    setIsSubmitting(true);
    const result = await editAccount(selectedAccount.id, data);
    setIsSubmitting(false);
    if (result) {
      setShowEditModal(false);
      setSelectedAccount(null);
    }
  };

  const handleDelete = async () => {
    if (!selectedAccount) return;
    setIsSubmitting(true);
    const success = await deleteAccount(selectedAccount.id);
    setIsSubmitting(false);
    if (success) {
      setShowDeleteModal(false);
      setSelectedAccount(null);
    }
  };

  const openEditModal = (account: TradingAccount) => {
    setSelectedAccount(account);
    setShowEditModal(true);
  };

  const openDeleteModal = (account: TradingAccount) => {
    setSelectedAccount(account);
    setShowDeleteModal(true);
  };

  const getAccountIcon = (account: TradingAccount) => {
    switch (account.accountType) {
      case 'challenge':
        return <Trophy className="text-yellow-400" size={24} />;
      case 'funded':
        return <Building2 className="text-green-400" size={24} />;
      case 'personal':
        return <User className="text-blue-400" size={24} />;
      default:
        return <Wallet className="text-slate-400" size={24} />;
    }
  };

  const getAccountTypeBadge = (account: TradingAccount) => {
    switch (account.accountType) {
      case 'challenge':
        return (
          <span className="px-2 py-0.5 text-xs font-medium bg-yellow-500/10 text-yellow-400 rounded-full">
            Challenge
          </span>
        );
      case 'funded':
        return (
          <span className="px-2 py-0.5 text-xs font-medium bg-green-500/10 text-green-400 rounded-full">
            Funded
          </span>
        );
      case 'personal':
        return (
          <span className="px-2 py-0.5 text-xs font-medium bg-blue-500/10 text-blue-400 rounded-full">
            Personal
          </span>
        );
      default:
        return null;
    }
  };

  const formatCurrency = (amount: number, accountId: string) => {
    if (hiddenBalances.has(accountId)) return '••••••';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (loading || tradesLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn max-w-6xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Accounts</h1>
          <p className="text-slate-400 mt-1">
            Manage your trading accounts and track their performance
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="h-11 px-5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-lg shadow-blue-900/20 inline-flex items-center gap-2"
        >
          <Plus size={20} />
          Add Account
        </button>
      </div>

      {/* Accounts Grid */}
      {accounts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {accounts.map((account) => {
            const metrics = accountsMetrics.get(account.id);
            const currentBalance = metrics?.currentBalance ?? account.balance;
            const totalPnL = metrics?.totalPnL ?? 0;
            const isBalanceHidden = hiddenBalances.has(account.id);
            
            return (
            <div
              key={account.id}
              className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-5 shadow-xl hover:border-slate-700 transition-all"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center">
                    {getAccountIcon(account)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-white truncate max-w-[180px]">
                      {account.name}
                    </h3>
                    {getAccountTypeBadge(account)}
                  </div>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => toggleAccountBalance(account.id)}
                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                    title={isBalanceHidden ? 'Show balance' : 'Hide balance'}
                  >
                    {isBalanceHidden ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                  <button
                    onClick={() => openEditModal(account)}
                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => openDeleteModal(account)}
                    className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              {/* Balance */}
              <div className="mb-4">
                <p className="text-xs text-slate-400 mb-1">Current Balance</p>
                <p className="text-2xl font-bold text-white">{formatCurrency(currentBalance, account.id)}</p>
                {totalPnL !== 0 && !isBalanceHidden && (
                  <p className={`text-sm mt-1 ${totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {totalPnL >= 0 ? '+' : ''}{formatCurrency(totalPnL, account.id)} P&L
                  </p>
                )}
                {isBalanceHidden && totalPnL !== 0 && (
                  <p className="text-sm mt-1 text-slate-400">
                    ••••••
                  </p>
                )}
              </div>

              {/* Prop Firm Details */}
              {account.accountType !== 'personal' && (
                <div className="space-y-3 pt-3 border-t border-slate-800">
                  <div className="flex items-center gap-2 text-sm">
                    <Building2 size={14} className="text-slate-400" />
                    <span className="text-slate-300">
                      {(account as any).propFirmName}
                    </span>
                  </div>

                  {/* Account Metrics */}
                  {metrics && !isBalanceHidden && (
                    <div className="space-y-2 mb-3">
                      {/* Daily Loss Display */}
                      <div className={`p-2 rounded-lg ${metrics.isViolatingDailyLoss ? 'bg-red-500/10 border border-red-500/20' : 'bg-slate-800/50'}`}>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-slate-400">Daily Loss</span>
                          <span className={`text-xs font-medium ${metrics.isViolatingDailyLoss ? 'text-red-400' : 'text-slate-300'}`}>
                            ${metrics.dailyLoss.toFixed(2)} / ${metrics.maxDailyLossLimit.toFixed(2)}
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${metrics.isViolatingDailyLoss ? 'bg-red-500' : 'bg-orange-400'}`}
                            style={{ width: `${Math.min((metrics.dailyLoss / metrics.maxDailyLossLimit) * 100, 100)}%` }}
                          />
                        </div>
                      </div>

                      {/* Max Drawdown Display */}
                      <div className={`p-2 rounded-lg ${metrics.isViolatingMaxDrawdown ? 'bg-red-500/10 border border-red-500/20' : 'bg-slate-800/50'}`}>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-slate-400">Max Drawdown</span>
                          <span className={`text-xs font-medium ${metrics.isViolatingMaxDrawdown ? 'text-red-400' : 'text-slate-300'}`}>
                            ${metrics.currentDrawdown.toFixed(2)} / ${metrics.maxDrawdownLimit.toFixed(2)}
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${metrics.isViolatingMaxDrawdown ? 'bg-red-500' : 'bg-yellow-400'}`}
                            style={{ width: `${Math.min((metrics.currentDrawdown / metrics.maxDrawdownLimit) * 100, 100)}%` }}
                          />
                        </div>
                      </div>

                      {/* Challenge - Profit Target */}
                      {account.accountType === 'challenge' && metrics.profitTarget && (
                        <div className="p-2 rounded-lg bg-slate-800/50">
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-slate-400">Profit Target</span>
                            <span className="text-xs font-medium text-green-400">
                              ${(metrics.profitProgress || 0).toFixed(2)} / ${metrics.profitTarget.toFixed(2)}
                            </span>
                          </div>
                          <div className="mt-1 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-green-400"
                              style={{ width: `${Math.min(((metrics.profitProgress || 0) / metrics.profitTarget) * 100, 100)}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    {/* Profit Target - Only for challenge */}
                    {account.accountType === 'challenge' && (
                      <div className="flex items-center gap-2">
                        <Target size={14} className="text-green-400" />
                        <div>
                          <p className="text-xs text-slate-400">Target</p>
                          <p className="text-sm font-medium text-green-400">
                            {(account as any).profitTarget}%
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Daily DD */}
                    <div className="flex items-center gap-2">
                      <TrendingDown size={14} className="text-orange-400" />
                      <div>
                        <p className="text-xs text-slate-400">Daily DD</p>
                        <p className="text-sm font-medium text-orange-400">
                          {(account as any).maxDailyDrawdown}%
                        </p>
                      </div>
                    </div>

                    {/* Max DD */}
                    <div className="flex items-center gap-2">
                      <AlertTriangle size={14} className="text-red-400" />
                      <div>
                        <p className="text-xs text-slate-400">Max DD</p>
                        <p className="text-sm font-medium text-red-400">
                          {(account as any).maxDrawdown}%
                        </p>
                      </div>
                    </div>

                    {/* Consistency */}
                    {(account as any).consistency && (
                      <div className="flex items-center gap-2">
                        <TrendingUp size={14} className="text-blue-400" />
                        <div>
                          <p className="text-xs text-slate-400">Consistency</p>
                          <p className="text-sm font-medium text-blue-400">
                            {(account as any).consistency}%
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
          })}
        </div>
      ) : (
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-12 text-center shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center mx-auto mb-4">
            <Wallet className="text-blue-400" size={32} />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">No accounts yet</h3>
          <p className="text-slate-400 mb-6">
            Create your first trading account to start tracking your performance across different accounts.
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="h-11 px-5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-lg shadow-blue-900/20 inline-flex items-center justify-center gap-2"
          >
            <Plus size={20} />
            Create Your First Account
          </button>
        </div>
      )}

      {/* Create Account Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Account"
        size="lg"
      >
        <AccountForm
          onSubmit={handleCreate}
          onCancel={() => setShowCreateModal(false)}
          isSubmitting={isSubmitting}
        />
      </Modal>

      {/* Edit Account Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedAccount(null);
        }}
        title="Edit Account"
        size="lg"
      >
        {selectedAccount && (
          <AccountForm
            initialData={selectedAccount}
            onSubmit={handleEdit}
            onCancel={() => {
              setShowEditModal(false);
              setSelectedAccount(null);
            }}
            isSubmitting={isSubmitting}
          />
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setSelectedAccount(null);
        }}
        title="Delete Account"
        size="sm"
      >
        <div className="text-center">
          <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
            <Trash2 className="text-red-400" size={24} />
          </div>
          <p className="text-slate-300 mb-2">
            Are you sure you want to delete{' '}
            <span className="font-semibold text-white">{selectedAccount?.name}</span>?
          </p>
          <p className="text-sm text-slate-400 mb-6">
            This action cannot be undone. Trades associated with this account will no longer be linked.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => {
                setShowDeleteModal(false);
                setSelectedAccount(null);
              }}
              className="flex-1 h-11 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-lg transition-all disabled:opacity-50"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              className="flex-1 h-11 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-all disabled:opacity-50"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
