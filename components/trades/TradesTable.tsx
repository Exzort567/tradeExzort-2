// ============================================
// TRADES TABLE COMPONENT
// ============================================

'use client';

import { useState } from 'react';
import { Trade, AssetType, Session } from '@/types';
import { format, parseISO } from 'date-fns';
import {
  Eye,
  Pencil,
  Trash2,
  ArrowUpDown,
  Filter,
  Search,
  X,
  Wallet,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { useAccountContext } from '@/contexts/AccountContext';

interface TradesTableProps {
  trades: Trade[];
  onView: (trade: Trade) => void;
  onEdit: (trade: Trade) => void;
  onDelete: (trade: Trade) => void;
}

type SortField = 'tradeDate' | 'symbol' | 'pnl' | 'assetType' | 'session';
type SortOrder = 'asc' | 'desc';

const ITEMS_PER_PAGE = 10;

export function TradesTable({
  trades,
  onView,
  onEdit,
  onDelete,
}: TradesTableProps) {
  const { accounts } = useAccountContext();
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('tradeDate');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [filterAsset, setFilterAsset] = useState<AssetType | 'all'>('all');
  const [filterSession, setFilterSession] = useState<Session | 'all'>('all');
  const [filterResult, setFilterResult] = useState<'all' | 'win' | 'loss'>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  // Helper to get account name
  const getAccountName = (accountId: string): string => {
    const account = accounts.find((a) => a.id === accountId);
    return account?.name || 'Unknown Account';
  };

  // Filter and sort trades
  const filteredTrades = trades
    .filter((trade) => {
      if (search && !trade.symbol.toLowerCase().includes(search.toLowerCase())) {
        return false;
      }
      if (filterAsset !== 'all' && trade.assetType !== filterAsset) {
        return false;
      }
      if (filterSession !== 'all' && trade.session !== filterSession) {
        return false;
      }
      if (filterResult === 'win' && trade.pnl <= 0) return false;
      if (filterResult === 'loss' && trade.pnl >= 0) return false;
      return true;
    })
    .sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case 'tradeDate':
          comparison = new Date(a.tradeDate).getTime() - new Date(b.tradeDate).getTime();
          break;
        case 'symbol':
          comparison = a.symbol.localeCompare(b.symbol);
          break;
        case 'pnl':
          comparison = a.pnl - b.pnl;
          break;
        case 'assetType':
          comparison = a.assetType.localeCompare(b.assetType);
          break;
        case 'session':
          comparison = a.session.localeCompare(b.session);
          break;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const formatPnL = (pnl: number) => {
    const prefix = pnl > 0 ? '+' : '';
    return `${prefix}$${pnl.toFixed(2)}`;
  };

  const clearFilters = () => {
    setSearch('');
    setFilterAsset('all');
    setFilterSession('all');
    setFilterResult('all');
    setCurrentPage(1);
  };

  const hasActiveFilters =
    search || filterAsset !== 'all' || filterSession !== 'all' || filterResult !== 'all';

  // Pagination calculations
  const totalPages = Math.ceil(filteredTrades.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedTrades = filteredTrades.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-4">
      {/* Search and Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            size={20}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by symbol..."
            className="w-full h-11 pl-10 pr-4 bg-slate-950/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm"
          />
        </div>

        {/* Filter Toggle */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`h-11 px-4 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-medium rounded-lg transition-all flex items-center gap-2 ${
            hasActiveFilters ? 'border-blue-500' : ''
          }`}
        >
          <Filter size={18} />
          Filters
          {hasActiveFilters && (
            <span className="w-5 h-5 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center">
              !
            </span>
          )}
        </button>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-xl p-4 animate-fadeIn">
          <div className="flex flex-wrap gap-4">
            {/* Asset Type Filter */}
            <div className="flex-1 min-w-[150px]">
              <label className="block text-sm font-medium text-slate-300 mb-1">
                Asset Type
              </label>
              <select
                value={filterAsset}
                onChange={(e) => setFilterAsset(e.target.value as AssetType | 'all')}
                className="w-full h-10 px-3 bg-slate-950/50 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500 appearance-none cursor-pointer"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%2364748b' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                  backgroundPosition: 'right 0.5rem center',
                  backgroundRepeat: 'no-repeat',
                  backgroundSize: '1.25em 1.25em',
                }}
              >
                <option value="all">All Types</option>
                <option value="Indices">Indices</option>
                <option value="Commodities">Commodities</option>
                <option value="Forex">Forex</option>
                <option value="Crypto">Crypto</option>
              </select>
            </div>

            {/* Session Filter */}
            <div className="flex-1 min-w-[150px]">
              <label className="block text-sm font-medium text-slate-300 mb-1">
                Session
              </label>
              <select
                value={filterSession}
                onChange={(e) => setFilterSession(e.target.value as Session | 'all')}
                className="w-full h-10 px-3 bg-slate-950/50 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500 appearance-none cursor-pointer"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%2364748b' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                  backgroundPosition: 'right 0.5rem center',
                  backgroundRepeat: 'no-repeat',
                  backgroundSize: '1.25em 1.25em',
                }}
              >
                <option value="all">All Sessions</option>
                <option value="Asia">Asia</option>
                <option value="London">London</option>
                <option value="New York">New York</option>
              </select>
            </div>

            {/* Result Filter */}
            <div className="flex-1 min-w-[150px]">
              <label className="block text-sm font-medium text-slate-300 mb-1">
                Result
              </label>
              <select
                value={filterResult}
                onChange={(e) => setFilterResult(e.target.value as 'all' | 'win' | 'loss')}
                className="w-full h-10 px-3 bg-slate-950/50 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500 appearance-none cursor-pointer"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%2364748b' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                  backgroundPosition: 'right 0.5rem center',
                  backgroundRepeat: 'no-repeat',
                  backgroundSize: '1.25em 1.25em',
                }}
              >
                <option value="all">All Results</option>
                <option value="win">Wins Only</option>
                <option value="loss">Losses Only</option>
              </select>
            </div>

            {/* Clear Filters */}
            {hasActiveFilters && (
              <div className="flex items-end">
                <button
                  onClick={clearFilters}
                  className="h-10 px-4 bg-slate-700 hover:bg-slate-600 text-slate-300 font-medium rounded-lg transition-all flex items-center gap-2"
                >
                  <X size={16} />
                  Clear
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">
          Showing {filteredTrades.length > 0 ? startIndex + 1 : 0}-{Math.min(endIndex, filteredTrades.length)} of {filteredTrades.length} trades
        </p>
        {totalPages > 1 && (
          <div className="flex items-center gap-1">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="h-8 w-8 flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="px-3 text-sm text-slate-400">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="h-8 w-8 flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>

      {/* Table - Desktop View */}
      <div className="hidden lg:block bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              <th>
                <button
                  onClick={() => handleSort('tradeDate')}
                  className="flex items-center gap-1 hover:text-[var(--primary)]"
                >
                  Date
                  <ArrowUpDown size={14} />
                </button>
              </th>
              <th>
                <button
                  onClick={() => handleSort('symbol')}
                  className="flex items-center gap-1 hover:text-[var(--primary)]"
                >
                  Symbol
                  <ArrowUpDown size={14} />
                </button>
              </th>
              <th>Account</th>
              <th>
                <button
                  onClick={() => handleSort('assetType')}
                  className="flex items-center gap-1 hover:text-[var(--primary)]"
                >
                  Type
                  <ArrowUpDown size={14} />
                </button>
              </th>
              <th>
                <button
                  onClick={() => handleSort('session')}
                  className="flex items-center gap-1 hover:text-[var(--primary)]"
                >
                  Session
                  <ArrowUpDown size={14} />
                </button>
              </th>
              <th>Direction</th>
              <th>
                <button
                  onClick={() => handleSort('pnl')}
                  className="flex items-center gap-1 hover:text-[var(--primary)]"
                >
                  PnL
                  <ArrowUpDown size={14} />
                </button>
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedTrades.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-8 text-slate-400">
                  No trades found
                </td>
              </tr>
            ) : (
              paginatedTrades.map((trade) => {
                // Parse date as local date to avoid timezone issues
                const dateStr = trade.tradeDate.split('T')[0];
                const [year, month, day] = dateStr.split('-').map(Number);
                const localDate = new Date(year, month - 1, day);
                
                return (
                <tr key={trade.id}>
                  <td className="whitespace-nowrap">
                    {format(localDate, 'MMM dd, yyyy')}
                  </td>
                  <td className="font-semibold">{trade.symbol}</td>
                  <td>
                    <span className="px-2 py-1 text-xs rounded-full bg-slate-700/50 text-slate-300 truncate max-w-[120px] inline-block">
                      {trade.accountId ? getAccountName(trade.accountId) : 'No Account'}
                    </span>
                  </td>
                  <td>
                    <span className="px-2 py-1 text-xs rounded-full bg-[var(--primary)]/10 text-[var(--primary)]">
                      {trade.assetType}
                    </span>
                  </td>
                  <td>
                    <span className="px-2 py-1 text-xs rounded-full bg-[var(--secondary)]/10 text-[var(--secondary)]">
                      {trade.session}
                    </span>
                  </td>
                  <td>
                    {trade.direction ? (
                      <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full font-medium ${
                        trade.direction === 'Long'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-red-500/10 text-red-400 border border-red-500/20'
                      }`}>
                        {trade.direction === 'Long' ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                        {trade.direction}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-500">-</span>
                    )}
                  </td>
                  <td
                    className={`font-semibold ${
                      trade.pnl > 0
                        ? 'pnl-positive'
                        : trade.pnl < 0
                        ? 'pnl-negative'
                        : 'pnl-neutral'
                    }`}
                  >
                    {formatPnL(trade.pnl)}
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onView(trade)}
                        className="p-2 rounded-lg hover:bg-slate-700/50 transition-colors"
                        title="View"
                      >
                        <Eye size={18} className="text-slate-400" />
                      </button>
                      <button
                        onClick={() => onEdit(trade)}
                        className="p-2 rounded-lg hover:bg-slate-700/50 transition-colors"
                        title="Edit"
                      >
                        <Pencil size={18} className="text-blue-400" />
                      </button>
                      <button
                        onClick={() => onDelete(trade)}
                        className="p-2 rounded-lg hover:bg-red-500/10 transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={18} className="text-red-400" />
                      </button>
                    </div>
                  </td>
                </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Card View - Mobile */}
      <div className="lg:hidden space-y-3">
        {paginatedTrades.length === 0 ? (
          <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
            No trades found
          </div>
        ) : (
          paginatedTrades.map((trade) => (
            <div
              key={trade.id}
              className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-xl p-4 space-y-3"
            >
              {/* Header Row */}
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">{trade.symbol}</h3>
                  <p className="text-sm text-slate-400">
                    {(() => {
                      // Parse date as local date to avoid timezone issues
                      const dateStr = trade.tradeDate.split('T')[0];
                      const [year, month, day] = dateStr.split('-').map(Number);
                      const localDate = new Date(year, month - 1, day);
                      return format(localDate, 'MMM dd, yyyy');
                    })()}
                  </p>
                </div>
                <div
                  className={`text-lg font-bold ${
                    trade.pnl > 0
                      ? 'pnl-positive'
                      : trade.pnl < 0
                      ? 'pnl-negative'
                      : 'pnl-neutral'
                  }`}
                >
                  {formatPnL(trade.pnl)}
                </div>
              </div>

              {/* Info Badges */}
              <div className="flex flex-wrap gap-2">
                <span className="px-2 py-1 text-xs rounded-full bg-slate-700/50 text-slate-300 flex items-center gap-1">
                  <Wallet size={12} />
                  {trade.accountId ? getAccountName(trade.accountId) : 'No Account'}
                </span>
                <span className="px-2 py-1 text-xs rounded-full bg-[var(--primary)]/10 text-[var(--primary)]">
                  {trade.assetType}
                </span>
                <span className="px-2 py-1 text-xs rounded-full bg-[var(--secondary)]/10 text-[var(--secondary)]">
                  {trade.session}
                </span>
                {trade.direction && (
                  <span className={`px-2 py-1 text-xs rounded-full flex items-center gap-1 font-medium ${
                    trade.direction === 'Long'
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : 'bg-red-500/10 text-red-400'
                  }`}>
                    {trade.direction === 'Long' ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                    {trade.direction}
                  </span>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-2 border-t border-slate-700">
                <button
                  onClick={() => onView(trade)}
                  className="flex-1 h-9 px-3 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Eye size={16} />
                  View
                </button>
                <button
                  onClick={() => onEdit(trade)}
                  className="flex-1 h-9 px-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Pencil size={16} />
                  Edit
                </button>
                <button
                  onClick={() => onDelete(trade)}
                  className="h-9 px-3 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination - Bottom */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            onClick={() => handlePageChange(1)}
            disabled={currentPage === 1}
            className="h-9 px-3 text-sm rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            First
          </button>
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="h-9 w-9 flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft size={18} />
          </button>

          {/* Page Numbers */}
          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }

              return (
                <button
                  key={pageNum}
                  onClick={() => handlePageChange(pageNum)}
                  className={`h-9 w-9 flex items-center justify-center rounded-lg transition-colors ${
                    currentPage === pageNum
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-800 hover:bg-slate-700'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="h-9 w-9 flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight size={18} />
          </button>
          <button
            onClick={() => handlePageChange(totalPages)}
            disabled={currentPage === totalPages}
            className="h-9 px-3 text-sm rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Last
          </button>
        </div>
      )}
    </div>
  );
}
