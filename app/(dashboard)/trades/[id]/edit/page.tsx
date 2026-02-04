// ============================================
// EDIT TRADE PAGE
// ============================================

'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useTrades } from '@/hooks/useTrades';
import { TradeForm } from '@/components/trades/TradeForm';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Trade, TradeFormData } from '@/types';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { getTrade } from '@/lib/storage/trades';

export default function EditTradePage() {
  const { user } = useAuth();
  const { editTrade } = useTrades(user?.id || null);
  const router = useRouter();
  const params = useParams();
  const tradeId = params.id as string;

  const [trade, setTrade] = useState<Trade | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const loadTrade = async () => {
      if (!user?.id || !tradeId) return;

      const fetchedTrade = await getTrade(tradeId, user.id);
      setTrade(fetchedTrade);
      setLoading(false);
    };

    loadTrade();
  }, [user?.id, tradeId]);

  const handleSubmit = async (data: TradeFormData) => {
    if (!trade) return;

    setIsSubmitting(true);
    const updatedTrade = await editTrade(trade.id, data);
    setIsSubmitting(false);

    if (updatedTrade) {
      router.push('/trades');
    }
  };

  const handleCancel = () => {
    router.back();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!trade) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-white mb-2">
          Trade not found
        </h2>
        <p className="text-slate-400 mb-6">
          The trade you&apos;re looking for doesn&apos;t exist.
        </p>
        <Link href="/trades" className="h-11 px-5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all duration-200 inline-flex items-center justify-center">
          Back to Trades
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fadeIn">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/trades"
          className="p-2 rounded-lg hover:bg-slate-700/50 transition-colors text-slate-300"
        >
          <ArrowLeft size={24} />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-white">Edit Trade</h1>
          <p className="text-slate-400 mt-1">
            Update trade for {trade.symbol}
          </p>
        </div>
      </div>

      {/* Trade Form */}
      <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-8 shadow-2xl">
        <TradeForm
          initialData={trade}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isSubmitting={isSubmitting}
        />
      </div>
    </div>
  );
}
