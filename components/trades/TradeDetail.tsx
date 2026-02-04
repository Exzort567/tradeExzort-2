// ============================================
// TRADE DETAIL VIEW COMPONENT
// ============================================

'use client';

import { Trade } from '@/types';
import { format, parseISO } from 'date-fns';
import {
  Calendar,
  Clock,
  DollarSign,
  Tag,
  TrendingUp,
  TrendingDown,
  MessageSquare,
  Image as ImageIcon,
} from 'lucide-react';

interface TradeDetailProps {
  trade: Trade;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function TradeDetail({ trade, onEdit, onDelete }: TradeDetailProps) {
  const isProfit = trade.pnl > 0;
  const isLoss = trade.pnl < 0;

  const formatPnL = (pnl: number) => {
    const prefix = pnl > 0 ? '+' : '';
    return `${prefix}$${pnl.toFixed(2)}`;
  };

  return (
    <div className="space-y-6">
      {/* Header with PnL */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold text-white">{trade.symbol}</h3>
          <div className="flex items-center gap-2 mt-1">
            <span className="px-2 py-1 text-xs rounded-full bg-[var(--primary)]/10 text-[var(--primary)]">
              {trade.assetType}
            </span>
            <span className="px-2 py-1 text-xs rounded-full bg-[var(--secondary)]/10 text-[var(--secondary)]">
              {trade.session}
            </span>
          </div>
        </div>
        <div
          className={`text-3xl font-bold ${
            isProfit
              ? 'pnl-positive'
              : isLoss
              ? 'pnl-negative'
              : 'pnl-neutral'
          }`}
        >
          {formatPnL(trade.pnl)}
        </div>
      </div>

      {/* Trade Info Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-800/50">
          <Calendar className="text-[var(--primary)]" size={20} />
          <div>
            <p className="text-xs text-gray-400">Trade Date</p>
            <p className="font-medium text-white">
              {format(parseISO(trade.tradeDate), 'MMM dd, yyyy')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-800/50">
          <Clock className="text-[var(--secondary)]" size={20} />
          <div>
            <p className="text-xs text-gray-400">Session</p>
            <p className="font-medium text-white">{trade.session}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-800/50">
          <Tag className="text-[var(--accent)]" size={20} />
          <div>
            <p className="text-xs text-gray-400">Asset Type</p>
            <p className="font-medium text-white">{trade.assetType}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-800/50">
          {isProfit ? (
            <TrendingUp className="text-green-500" size={20} />
          ) : (
            <TrendingDown className="text-red-500" size={20} />
          )}
          <div>
            <p className="text-xs text-gray-400">Result</p>
            <p className={`font-medium ${isProfit ? 'pnl-positive' : 'pnl-negative'}`}>
              {isProfit ? 'Win' : isLoss ? 'Loss' : 'Breakeven'}
            </p>
          </div>
        </div>
      </div>

      {/* Screenshots */}
      {((trade.screenshots && trade.screenshots.length > 0) || trade.screenshot) && (
        <div>
          <div className="flex items-center gap-2 mb-2">
            <ImageIcon className="text-gray-400" size={16} />
            <span className="text-sm font-medium text-white">Screenshot{(trade.screenshots && trade.screenshots.length > 1) ? 's' : ''}</span>
          </div>
          {trade.screenshots && trade.screenshots.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {trade.screenshots.map((screenshot, index) => (
                <img
                  key={index}
                  src={screenshot}
                  alt={`Trade screenshot ${index + 1}`}
                  className="w-full rounded-xl border border-gray-700 cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={() => window.open(screenshot, '_blank')}
                />
              ))}
            </div>
          ) : trade.screenshot ? (
            <img
              src={trade.screenshot}
              alt="Trade screenshot"
              className="w-full rounded-xl border border-gray-700 cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => window.open(trade.screenshot, '_blank')}
            />
          ) : null}
        </div>
      )}

      {/* Confluences */}
      {trade.confluences && trade.confluences.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-2">
            <MessageSquare className="text-gray-400" size={16} />
            <span className="text-sm font-medium text-white">Confluence Factors</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {trade.confluences.map((confluence, index) => (
              <span
                key={index}
                className="px-3 py-1.5 bg-blue-500/10 border border-blue-500/30 rounded-lg text-sm text-blue-300"
              >
                {confluence}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Comments */}
      {trade.comment && (
        <div>
          <div className="flex items-center gap-2 mb-2">
            <MessageSquare className="text-gray-400" size={16} />
            <span className="text-sm font-medium text-white">Notes</span>
          </div>
          <p className="text-gray-300 p-4 rounded-xl bg-gray-800/50 whitespace-pre-wrap">
            {trade.comment}
          </p>
        </div>
      )}

      {/* Actions */}
      {(onEdit || onDelete) && (
        <div className="flex gap-3 pt-4 border-t border-gray-700">
          {onEdit && (
            <button onClick={onEdit} className="btn-secondary flex-1">
              Edit Trade
            </button>
          )}
          {onDelete && (
            <button onClick={onDelete} className="btn-danger flex-1">
              Delete Trade
            </button>
          )}
        </div>
      )}
    </div>
  );
}
