// ============================================
// TRADE DETAIL VIEW COMPONENT (REDESIGNED)
// ============================================

'use client';

import { useState } from 'react';
import { Trade } from '@/types';
import { format } from 'date-fns';
import {
  Calendar,
  Clock,
  Tag,
  MessageSquare,
  Image as ImageIcon,
  Wallet,
  Heart,
  ArrowUpRight,
  ArrowDownRight,
  Shield,
  Target,
  BarChart3,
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

  // R-Multiple calculation
  const rMultiple = trade.riskAmount && trade.riskAmount > 0
    ? trade.pnl / trade.riskAmount
    : null;

  // Parse date
  const tradeDate = (() => {
    const dateStr = trade.tradeDate.split('T')[0];
    const [year, month, day] = dateStr.split('-').map(Number);
    return new Date(year, month - 1, day);
  })();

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
      <div className="space-y-4">
        {/* ===== Hero Header ===== */}
        <div className={`relative rounded-xl p-4 border ${
          isProfit 
            ? 'bg-gradient-to-br from-emerald-500/10 to-emerald-900/5 border-emerald-500/20' 
            : isLoss 
            ? 'bg-gradient-to-br from-red-500/10 to-red-900/5 border-red-500/20'
            : 'bg-gradient-to-br from-slate-500/10 to-slate-900/5 border-slate-500/20'
        }`}>
          {/* Top Row: Symbol + Direction Badge */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-bold text-white">{trade.symbol}</h3>
              {trade.direction && (
                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                  trade.direction === 'Long'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-red-500/20 text-red-400 border border-red-500/30'
                }`}>
                  {trade.direction === 'Long' ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                  {trade.direction}
                </span>
              )}
            </div>
            <span className={`px-2 py-0.5 text-xs rounded-full font-semibold ${
              isProfit ? 'bg-emerald-500/20 text-emerald-400' : isLoss ? 'bg-red-500/20 text-red-400' : 'bg-slate-500/20 text-slate-400'
            }`}>
              {isProfit ? 'WIN' : isLoss ? 'LOSS' : 'BE'}
            </span>
          </div>

          {/* PnL Big Number */}
          <div className={`text-3xl font-black mb-1 ${
            isProfit ? 'text-emerald-400' : isLoss ? 'text-red-400' : 'text-slate-400'
          }`}>
            {formatPnL(trade.pnl)}
          </div>

          {/* R-Multiple & Risk Row */}
          <div className="flex items-center gap-3 text-sm">
            {rMultiple !== null && (
              <span className={`font-semibold ${
                rMultiple >= 0 ? 'text-emerald-400' : 'text-red-400'
              }`}>
                {rMultiple >= 0 ? '+' : ''}{rMultiple.toFixed(2)}R
              </span>
            )}
            {trade.riskAmount !== undefined && trade.riskAmount > 0 && (
              <span className="text-slate-400 flex items-center gap-1">
                <Shield size={12} />
                Risked ${trade.riskAmount.toFixed(2)}
              </span>
            )}
          </div>
        </div>

        {/* ===== Quick Info Pills ===== */}
        <div className="flex flex-wrap gap-2">
          {trade.accountId && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-slate-800/80 text-slate-300 border border-slate-700/50">
              <Wallet size={12} className="text-slate-400" />
              {getAccountName(trade.accountId)}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-slate-800/80 text-slate-300 border border-slate-700/50">
            <Calendar size={12} className="text-blue-400" />
            {format(tradeDate, 'MMM dd, yyyy')}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-slate-800/80 text-slate-300 border border-slate-700/50">
            <Clock size={12} className="text-purple-400" />
            {trade.session}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-slate-800/80 text-slate-300 border border-slate-700/50">
            <BarChart3 size={12} className="text-cyan-400" />
            {trade.assetType}
          </span>
        </div>

        {/* ===== Screenshots ===== */}
        {images.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <ImageIcon className="text-slate-400" size={14} />
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Screenshots</span>
            </div>
            <div className={`grid gap-2 ${images.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
              {images.map((screenshot, index) => (
                <img
                  key={index}
                  src={screenshot}
                  alt={`Trade screenshot ${index + 1}`}
                  className={`w-full ${images.length === 1 ? 'h-40' : 'h-24'} object-cover rounded-lg border border-slate-700/50 cursor-pointer hover:opacity-80 hover:border-blue-500/50 transition-all`}
                  onClick={() => openImageViewer(index)}
                />
              ))}
            </div>
          </div>
        )}

        {/* ===== Confluences ===== */}
        {trade.confluences && trade.confluences.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Target className="text-slate-400" size={14} />
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Confluences</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {trade.confluences.map((confluence, index) => (
                <span
                  key={index}
                  className="px-2.5 py-1 bg-blue-500/10 border border-blue-500/20 rounded-lg text-xs text-blue-300 font-medium"
                >
                  {confluence}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* ===== Tags ===== */}
        {trade.tags && trade.tags.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Tag className="text-slate-400" size={14} />
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Tags</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {trade.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-2.5 py-1 bg-purple-500/10 border border-purple-500/20 rounded-lg text-xs text-purple-300 font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* ===== Emotions ===== */}
        {trade.emotions && trade.emotions.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Heart className="text-slate-400" size={14} />
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Emotions</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {trade.emotions.map((emotion, index) => (
                <span
                  key={index}
                  className="px-2.5 py-1 bg-amber-500/10 border border-amber-500/20 rounded-lg text-xs text-amber-300 font-medium"
                >
                  {emotion}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* ===== Notes ===== */}
        {trade.comment && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <MessageSquare className="text-slate-400" size={14} />
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Notes</span>
            </div>
            <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/30">
              <p className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">
                {trade.comment}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ===== Actions ===== */}
      {(onEdit || onDelete) && (
        <div className="flex gap-2 pt-4 mt-4 border-t border-slate-700/50 shrink-0">
          {onEdit && (
            <button onClick={onEdit} className="btn-secondary flex-1 h-10 text-sm font-semibold">
              Edit Trade
            </button>
          )}
          {onDelete && (
            <button onClick={onDelete} className="btn-danger flex-1 h-10 text-sm font-semibold">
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
