// ============================================
// TRADE DETAIL VIEW COMPONENT
// ============================================

'use client';

import { useState } from 'react';
import { Trade } from '@/types';
import { format } from 'date-fns';
import {
  Calendar,
  Clock,
  DollarSign,
  Tag,
  TrendingUp,
  TrendingDown,
  MessageSquare,
  Image as ImageIcon,
  Wallet,
  Heart,
} from 'lucide-react';
import { useAccountContext } from '@/contexts/AccountContext';
import { ImageViewer } from '@/components/ui/ImageViewer';

interface TradeDetailProps {
  trade: Trade;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function TradeDetail({ trade, onEdit, onDelete }: TradeDetailProps) {
  const { accounts } = useAccountContext();
  const [isImageViewerOpen, setIsImageViewerOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const isProfit = trade.pnl > 0;
  const isLoss = trade.pnl < 0;

  const formatPnL = (pnl: number) => {
    const prefix = pnl > 0 ? '+' : '';
    return `${prefix}$${pnl.toFixed(2)}`;
  };

  const getAccountName = (accountId: string): string => {
    const account = accounts.find((a) => a.id === accountId);
    return account?.name || 'Unknown Account';
  };

  // Get all images from trade
  const images = trade.screenshots && trade.screenshots.length > 0
    ? trade.screenshots
    : trade.screenshot
    ? [trade.screenshot]
    : [];

  const openImageViewer = (index: number) => {
    setCurrentImageIndex(index);
    setIsImageViewerOpen(true);
  };

  return (
    <div className="flex flex-col">
      {/* Scrollable Content Area */}
      <div className="space-y-3">
        {/* Header with PnL */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-bold text-white">{trade.symbol}</h3>
            <div className="flex items-center gap-1 mt-1 flex-wrap">
              {trade.accountId && (
                <span className="px-2 py-0.5 text-xs rounded-full bg-slate-700/50 text-slate-300 flex items-center gap-1">
                  <Wallet size={10} />
                  {getAccountName(trade.accountId)}
                </span>
              )}
              <span className="px-2 py-0.5 text-xs rounded-full bg-[var(--primary)]/10 text-[var(--primary)]">
                {trade.assetType}
              </span>
              <span className="px-2 py-0.5 text-xs rounded-full bg-[var(--secondary)]/10 text-[var(--secondary)]">
                {trade.session}
              </span>
            </div>
          </div>
          <div
            className={`text-xl font-bold shrink-0 ${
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
        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center gap-2 p-2 rounded-lg bg-gray-800/50">
            <Calendar className="text-[var(--primary)] shrink-0" size={14} />
            <div className="min-w-0">
              <p className="text-[10px] text-gray-400">Trade Date</p>
              <p className="text-xs font-medium text-white">
                {(() => {
                  // Parse date as local date to avoid timezone issues
                  const dateStr = trade.tradeDate.split('T')[0];
                  const [year, month, day] = dateStr.split('-').map(Number);
                  const localDate = new Date(year, month - 1, day);
                  return format(localDate, 'MMM dd, yyyy');
                })()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 p-2 rounded-lg bg-gray-800/50">
            <Clock className="text-[var(--secondary)] shrink-0" size={14} />
            <div className="min-w-0">
              <p className="text-[10px] text-gray-400">Session</p>
              <p className="text-xs font-medium text-white">{trade.session}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 p-2 rounded-lg bg-gray-800/50">
            <Tag className="text-[var(--accent)] shrink-0" size={14} />
            <div className="min-w-0">
              <p className="text-[10px] text-gray-400">Asset Type</p>
              <p className="text-xs font-medium text-white">{trade.assetType}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 p-2 rounded-lg bg-gray-800/50">
            {isProfit ? (
              <TrendingUp className="text-green-500 shrink-0" size={14} />
            ) : (
              <TrendingDown className="text-red-500 shrink-0" size={14} />
            )}
            <div className="min-w-0">
              <p className="text-[10px] text-gray-400">Result</p>
              <p className={`text-xs font-medium ${isProfit ? 'pnl-positive' : 'pnl-negative'}`}>
                {isProfit ? 'Win' : isLoss ? 'Loss' : 'Breakeven'}
              </p>
            </div>
          </div>
        </div>

        {/* Screenshots */}
        {((trade.screenshots && trade.screenshots.length > 0) || trade.screenshot) && (
          <div>
            <div className="flex items-center gap-2 mb-1">
              <ImageIcon className="text-gray-400" size={14} />
              <span className="text-xs font-medium text-white">Screenshot</span>
            </div>
            {trade.screenshots && trade.screenshots.length > 0 ? (
              <div className="grid grid-cols-2 gap-2">
                {trade.screenshots.map((screenshot, index) => (
                  <img
                    key={index}
                    src={screenshot}
                    alt={`Trade screenshot ${index + 1}`}
                    className="w-full h-24 object-cover rounded-lg border border-gray-700 cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={() => openImageViewer(index)}
                  />
                ))}
              </div>
            ) : trade.screenshot ? (
              <img
                src={trade.screenshot}
                alt="Trade screenshot"
                className="w-full h-32 object-contain rounded-lg border border-gray-700 cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => openImageViewer(0)}
              />
            ) : null}
          </div>
        )}

        {/* Confluences */}
        {trade.confluences && trade.confluences.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-1">
              <MessageSquare className="text-gray-400" size={14} />
              <span className="text-xs font-medium text-white">Confluence Factors</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {trade.confluences.map((confluence, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-blue-500/10 border border-blue-500/30 rounded text-xs text-blue-300"
                >
                  {confluence}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Tags */}
        {trade.tags && trade.tags.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Tag className="text-gray-400" size={14} />
              <span className="text-xs font-medium text-white">Trade Tags</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {trade.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-purple-500/10 border border-purple-500/30 rounded text-xs text-purple-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Emotions */}
        {trade.emotions && trade.emotions.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Heart className="text-gray-400" size={14} />
              <span className="text-xs font-medium text-white">Emotions</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {trade.emotions.map((emotion, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-green-500/10 border border-green-500/30 rounded text-xs text-green-300"
                >
                  {emotion}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Comments */}
        {trade.comment && (
          <div>
            <div className="flex items-center gap-2 mb-1">
              <MessageSquare className="text-gray-400" size={14} />
              <span className="text-xs font-medium text-white">Notes</span>
            </div>
            <p className="text-xs text-gray-300 p-2 rounded-lg bg-gray-800/50 whitespace-pre-wrap">
              {trade.comment}
            </p>
          </div>
        )}
      </div>

      {/* Actions - Always at bottom */}
      {(onEdit || onDelete) && (
        <div className="flex gap-2 pt-3 mt-3 border-t border-gray-700 shrink-0">
          {onEdit && (
            <button onClick={onEdit} className="btn-secondary flex-1 h-9 text-sm">
              Edit Trade
            </button>
          )}
          {onDelete && (
            <button onClick={onDelete} className="btn-danger flex-1 h-9 text-sm">
              Delete Trade
            </button>
          )}
        </div>
      )}

      {/* Image Viewer */}
      {images.length > 0 && (
        <ImageViewer
          isOpen={isImageViewerOpen}
          onClose={() => setIsImageViewerOpen(false)}
          images={images}
          currentIndex={currentImageIndex}
          onIndexChange={setCurrentImageIndex}
        />
      )}
    </div>
  );
}
