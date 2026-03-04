// ============================================
// ACCOUNT FORM COMPONENT
// ============================================

'use client';

import { useState } from 'react';
import { TradingAccount, AccountFormData, AccountType } from '@/types';

interface AccountFormProps {
  initialData?: TradingAccount;
  onSubmit: (data: AccountFormData) => Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
}

const accountTypes: { value: AccountType; label: string; description: string }[] = [
  { value: 'challenge', label: 'Challenge Account', description: 'Prop firm evaluation/challenge' },
  { value: 'funded', label: 'Funded Account', description: 'Prop firm funded account' },
  { value: 'personal', label: 'Personal Account', description: 'Your personal/live account' },
  { value: 'backtest', label: 'Backtest Account', description: 'Paper trading / strategy testing' },
];

export function AccountForm({
  initialData,
  onSubmit,
  onCancel,
  isSubmitting = false,
}: AccountFormProps) {
  const [formData, setFormData] = useState<AccountFormData>({
    name: initialData?.name || '',
    accountType: initialData?.accountType || 'personal',
    balance: initialData?.balance || 0,
    propFirmName: (initialData?.accountType === 'challenge' || initialData?.accountType === 'funded') 
      ? (initialData as any)?.propFirmName || '' 
      : '',
    maxDailyDrawdown: (initialData?.accountType === 'challenge' || initialData?.accountType === 'funded') 
      ? (initialData as any)?.maxDailyDrawdown || 0 
      : undefined,
    maxDrawdown: (initialData?.accountType === 'challenge' || initialData?.accountType === 'funded') 
      ? (initialData as any)?.maxDrawdown || 0 
      : undefined,
    profitTarget: initialData?.accountType === 'challenge' 
      ? (initialData as any)?.profitTarget || 0 
      : undefined,
    consistency: (initialData?.accountType === 'challenge' || initialData?.accountType === 'funded') 
      ? (initialData as any)?.consistency 
      : undefined,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Account name is required';
    }

    if (formData.balance < 0) {
      newErrors.balance = 'Balance cannot be negative';
    }

    if (formData.accountType === 'challenge' || formData.accountType === 'funded') {
      if (!formData.propFirmName?.trim()) {
        newErrors.propFirmName = 'Prop firm name is required';
      }
      if ((formData.maxDailyDrawdown || 0) < 0) {
        newErrors.maxDailyDrawdown = 'Max daily drawdown cannot be negative';
      }
      if ((formData.maxDrawdown || 0) < 0) {
        newErrors.maxDrawdown = 'Max drawdown cannot be negative';
      }
    }

    if (formData.accountType === 'challenge') {
      if ((formData.profitTarget || 0) < 0) {
        newErrors.profitTarget = 'Profit target cannot be negative';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    await onSubmit(formData);
  };

  const showPropFirmFields = formData.accountType === 'challenge' || formData.accountType === 'funded';
  const showProfitTarget = formData.accountType === 'challenge';

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* Account Type Selection */}
      <div className="flex flex-col gap-2">
        <label className="block text-sm font-medium text-slate-300 ml-1">
          Account Type *
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {accountTypes.map((type) => (
            <button
              key={type.value}
              type="button"
              onClick={() => setFormData((prev) => ({ ...prev, accountType: type.value }))}
              className={`p-4 rounded-xl border-2 transition-all text-left ${
                formData.accountType === type.value
                  ? 'border-blue-500 bg-blue-500/10'
                  : 'border-slate-700 bg-slate-950/50 hover:border-slate-600'
              }`}
            >
              <p className={`font-medium ${
                formData.accountType === type.value ? 'text-blue-400' : 'text-white'
              }`}>
                {type.label}
              </p>
              <p className="text-xs text-slate-400 mt-1">{type.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Account Name */}
      <div className="flex flex-col gap-2">
        <label className="block text-sm font-medium text-slate-300 ml-1">
          Account Name *
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
          placeholder="e.g., FTMO Challenge 100K, Personal MT5"
          className={`w-full h-11 px-4 bg-slate-950/50 border ${
            errors.name ? 'border-red-500' : 'border-slate-700'
          } rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm`}
        />
        {errors.name && <p className="text-red-400 text-sm ml-1">{errors.name}</p>}
      </div>

      {/* Prop Firm Name - Only for challenge/funded */}
      {showPropFirmFields && (
        <div className="flex flex-col gap-2">
          <label className="block text-sm font-medium text-slate-300 ml-1">
            Prop Firm Name *
          </label>
          <input
            type="text"
            value={formData.propFirmName || ''}
            onChange={(e) => setFormData((prev) => ({ ...prev, propFirmName: e.target.value }))}
            placeholder="e.g., FTMO, The5ers, MFF"
            className={`w-full h-11 px-4 bg-slate-950/50 border ${
              errors.propFirmName ? 'border-red-500' : 'border-slate-700'
            } rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm`}
          />
          {errors.propFirmName && <p className="text-red-400 text-sm ml-1">{errors.propFirmName}</p>}
        </div>
      )}

      {/* Balance */}
      <div className="flex flex-col gap-2">
        <label className="block text-sm font-medium text-slate-300 ml-1">
          Initial Balance ($) *
        </label>
        <input
          type="number"
          step="0.01"
          value={formData.balance}
          onChange={(e) => setFormData((prev) => ({ ...prev, balance: parseFloat(e.target.value) || 0 }))}
          placeholder="e.g., 100000"
          className={`w-full h-11 px-4 bg-slate-950/50 border ${
            errors.balance ? 'border-red-500' : 'border-slate-700'
          } rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm`}
        />
        {errors.balance && <p className="text-red-400 text-sm ml-1">{errors.balance}</p>}
      </div>

      {/* Prop Firm Rules - Only for challenge/funded */}
      {showPropFirmFields && (
        <>
          {/* Profit Target - Only for challenge */}
          {showProfitTarget && (
            <div className="flex flex-col gap-2">
              <label className="block text-sm font-medium text-slate-300 ml-1">
                Profit Target (%)
              </label>
              <input
                type="number"
                step="0.1"
                value={formData.profitTarget || 0}
                onChange={(e) => setFormData((prev) => ({ ...prev, profitTarget: parseFloat(e.target.value) || 0 }))}
                placeholder="e.g., 10"
                className={`w-full h-11 px-4 bg-slate-950/50 border ${
                  errors.profitTarget ? 'border-red-500' : 'border-slate-700'
                } rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm`}
              />
              {errors.profitTarget && <p className="text-red-400 text-sm ml-1">{errors.profitTarget}</p>}
              <p className="text-xs text-slate-500 ml-1">The profit target percentage to pass the challenge</p>
            </div>
          )}

          {/* Drawdown Rules */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <label className="block text-sm font-medium text-slate-300 ml-1">
                Max Daily Drawdown (%)
              </label>
              <input
                type="number"
                step="0.1"
                value={formData.maxDailyDrawdown || 0}
                onChange={(e) => setFormData((prev) => ({ ...prev, maxDailyDrawdown: parseFloat(e.target.value) || 0 }))}
                placeholder="e.g., 5"
                className={`w-full h-11 px-4 bg-slate-950/50 border ${
                  errors.maxDailyDrawdown ? 'border-red-500' : 'border-slate-700'
                } rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm`}
              />
              {errors.maxDailyDrawdown && <p className="text-red-400 text-sm ml-1">{errors.maxDailyDrawdown}</p>}
            </div>

            <div className="flex flex-col gap-2">
              <label className="block text-sm font-medium text-slate-300 ml-1">
                Max Total Drawdown (%)
              </label>
              <input
                type="number"
                step="0.1"
                value={formData.maxDrawdown || 0}
                onChange={(e) => setFormData((prev) => ({ ...prev, maxDrawdown: parseFloat(e.target.value) || 0 }))}
                placeholder="e.g., 10"
                className={`w-full h-11 px-4 bg-slate-950/50 border ${
                  errors.maxDrawdown ? 'border-red-500' : 'border-slate-700'
                } rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm`}
              />
              {errors.maxDrawdown && <p className="text-red-400 text-sm ml-1">{errors.maxDrawdown}</p>}
            </div>
          </div>

          {/* Consistency Rule */}
          <div className="flex flex-col gap-2">
            <label className="block text-sm font-medium text-slate-300 ml-1">
              Consistency Rule (%) - Optional
            </label>
            <input
              type="number"
              step="0.1"
              value={formData.consistency || ''}
              onChange={(e) => setFormData((prev) => ({ 
                ...prev, 
                consistency: e.target.value ? parseFloat(e.target.value) : undefined 
              }))}
              placeholder="e.g., 30 (leave empty if no rule)"
              className="w-full h-11 px-4 bg-slate-950/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm"
            />
            <p className="text-xs text-slate-500 ml-1">Maximum profit percentage from a single trading day</p>
          </div>
        </>
      )}

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 h-11 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-lg transition-all disabled:opacity-50"
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="flex-1 h-11 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all shadow-lg shadow-blue-900/20 disabled:opacity-50"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Saving...' : initialData ? 'Update Account' : 'Create Account'}
        </button>
      </div>
    </form>
  );
}
