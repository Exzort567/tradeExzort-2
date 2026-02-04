// ============================================
// ADD NEW TRADE PAGE
// ============================================

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useTrades } from '@/hooks/useTrades';
import { TradeForm } from '@/components/trades/TradeForm';
import { TradeFormData } from '@/types';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function NewTradePage() {
  const { user } = useAuth();
  const { addTrade } = useTrades(user?.id || null);
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (data: TradeFormData) => {
    setIsSubmitting(true);
    const trade = await addTrade(data);
    setIsSubmitting(false);

    if (trade) {
      router.push('/trades');
    }
  };

  const handleCancel = () => {
    router.back();
  };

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
          <h1 className="text-3xl font-bold text-white">Add Trade</h1>
          <p className="text-slate-400 mt-1">Record a new trade in your journal</p>
        </div>
      </div>

      {/* Trade Form */}
      <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-8 shadow-2xl">
        <TradeForm
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isSubmitting={isSubmitting}
        />
      </div>
    </div>
  );
}
