// ============================================
// DEBUG PAGE - DAILY RESET TROUBLESHOOTING
// ============================================

'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useAccountContext } from '@/contexts/AccountContext';
import { getResetTimeDebugInfo } from '@/lib/accountMetrics';
import { fixAllAccountResetDates } from '@/lib/storage/accounts';
import { useTrades } from '@/hooks/useTrades';
import { useAccountMetrics } from '@/hooks/useAccountMetrics';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { parseISO, format } from 'date-fns';

export default function DebugResetPage() {
  const { user } = useAuth();
  const { selectedAccount, refreshAccounts } = useAccountContext();
  const { trades } = useTrades(user?.id || null, selectedAccount?.id || null);
  const accountMetrics = useAccountMetrics(selectedAccount, trades);
  const [fixing, setFixing] = useState(false);
  const [fixed, setFixed] = useState(false);
  const [debugInfo, setDebugInfo] = useState(getResetTimeDebugInfo());

  const handleFixAccounts = async () => {
    if (!user) return;
    
    setFixing(true);
    try {
      const count = await fixAllAccountResetDates(user.id);
      await refreshAccounts();
      setFixed(true);
      alert(`Fixed ${count} account(s)`);
      // Refresh debug info
      setDebugInfo(getResetTimeDebugInfo());
    } catch (error) {
      console.error('Error fixing accounts:', error);
      alert('Error fixing accounts');
    } finally {
      setFixing(false);
    }
  };

  const handleRefresh = () => {
    setDebugInfo(getResetTimeDebugInfo());
    setFixed(false);
  };

  if (!user) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold text-white mb-4">Debug Page</h1>
        <p className="text-slate-300">Please log in to use this page.</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Daily Reset Debug Page</h1>
        <button
          onClick={handleRefresh}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Refresh
        </button>
      </div>

      {/* Reset Time Information */}
      <div className="bg-slate-800 rounded-lg p-6 space-y-3">
        <h2 className="text-xl font-semibold text-white mb-4">Reset Time Information</h2>
        <div className="grid grid-cols-1 gap-3 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-400">Current Time (UTC):</span>
            <span className="text-white font-mono">{debugInfo.currentTime}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Philippine Time:</span>
            <span className="text-white font-mono">{debugInfo.philippineTime}</span>
          </div>
          <div className="flex justify-between border-t border-slate-700 pt-3">
            <span className="text-slate-400">Last Reset (5am PH):</span>
            <span className="text-green-400 font-mono">{debugInfo.lastResetTime}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Next Reset (5am PH):</span>
            <span className="text-blue-400 font-mono">{debugInfo.nextResetTime}</span>
          </div>
        </div>
      </div>

      {/* Selected Account Information */}
      {selectedAccount && (
        <div className="bg-slate-800 rounded-lg p-6 space-y-3">
          <h2 className="text-xl font-semibold text-white mb-4">Selected Account</h2>
          <div className="grid grid-cols-1 gap-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-400">Account Name:</span>
              <span className="text-white">{selectedAccount.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Account Type:</span>
              <span className="text-white capitalize">{selectedAccount.accountType}</span>
            </div>
            
            {(selectedAccount.accountType === 'funded' || selectedAccount.accountType === 'challenge') && (
              <>
                <div className="flex justify-between border-t border-slate-700 pt-3">
                  <span className="text-slate-400">Stored Reset Date:</span>
                  <span className="text-white font-mono">
                    {selectedAccount.dailyLossResetDate}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Account Created:</span>
                  <span className="text-white font-mono">{selectedAccount.createdAt}</span>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Account Metrics */}
      {accountMetrics && (
        <div className="bg-slate-800 rounded-lg p-6 space-y-3">
          <h2 className="text-xl font-semibold text-white mb-4">Calculated Metrics</h2>
          <div className="grid grid-cols-1 gap-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-400">Daily Loss:</span>
              <span className="text-red-400 font-semibold">
                ${accountMetrics.dailyLoss.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Max Daily Loss Limit:</span>
              <span className="text-white">${accountMetrics.maxDailyLossLimit.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Total P&L:</span>
              <span className={accountMetrics.totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}>
                ${accountMetrics.totalPnL.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Current Drawdown:</span>
              <span className="text-yellow-400">${accountMetrics.currentDrawdown.toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Trades Information */}
      <div className="bg-slate-800 rounded-lg p-6 space-y-3">
        <h2 className="text-xl font-semibold text-white mb-4">Trades Since Last Reset</h2>
        {trades.length === 0 ? (
          <p className="text-slate-400">No trades found for this account.</p>
        ) : (
          <div className="space-y-2">
            <p className="text-sm text-slate-400 mb-3">
              Total Trades: {trades.length} | Showing trades after {format(parseISO(debugInfo.lastResetTime), 'MMM dd, yyyy hh:mm a')}
            </p>
            <div className="max-h-64 overflow-y-auto space-y-2">
              {trades
                .filter(t => {
                  const tradeDate = parseISO(t.tradeDate);
                  const resetDate = parseISO(debugInfo.lastResetTime);
                  return tradeDate >= resetDate;
                })
                .map((trade) => (
                  <div
                    key={trade.id}
                    className="flex justify-between items-center p-3 bg-slate-700 rounded text-sm"
                  >
                    <div>
                      <span className="text-white font-medium">{trade.symbol}</span>
                      <span className="text-slate-400 ml-2">
                        {format(parseISO(trade.tradeDate), 'MMM dd, hh:mm a')}
                      </span>
                    </div>
                    <span
                      className={`font-semibold ${
                        trade.pnl >= 0 ? 'text-green-400' : 'text-red-400'
                      }`}
                    >
                      {trade.pnl >= 0 ? '+' : ''}${trade.pnl.toFixed(2)}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Fix Button */}
      <div className="bg-slate-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Fix Account Reset Dates</h2>
        <p className="text-slate-300 text-sm mb-4">
          If your accounts have incorrect reset dates, click the button below to update all
          funded and challenge accounts to use the correct last 5am Philippine time reset.
        </p>
        <button
          onClick={handleFixAccounts}
          disabled={fixing}
          className={`px-6 py-3 rounded-lg font-semibold ${
            fixing
              ? 'bg-slate-600 text-slate-400 cursor-not-allowed'
              : 'bg-green-600 text-white hover:bg-green-700'
          }`}
        >
          {fixing ? (
            <span className="flex items-center gap-2">
              <LoadingSpinner size="sm" />
              Fixing...
            </span>
          ) : fixed ? (
            'Fixed! Refresh to see changes'
          ) : (
            'Fix All Account Reset Dates'
          )}
        </button>
      </div>
    </div>
  );
}
