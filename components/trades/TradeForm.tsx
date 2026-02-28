// ============================================
// TRADE FORM COMPONENT
// ============================================

'use client';

import { useState, useRef, useEffect } from 'react';
import { Trade, TradeFormData, AssetType, Session, TradingAccount, TradingEmotion, TradeDirection } from '@/types';
import { Upload, Image as ImageIcon, X, Wallet, Trophy, Building2, User, AlertCircle, Tag, Heart, ChevronDown, Pencil, Trash2, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useAccountContext } from '@/contexts/AccountContext';
import Link from 'next/link';

interface TradeFormProps {
  initialData?: Trade;
  onSubmit: (data: TradeFormData) => Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
}

const assetTypes: AssetType[] = ['Indices', 'Commodities', 'Forex', 'Crypto'];
const sessions: Session[] = ['Asia', 'London', 'New York'];
const directions: TradeDirection[] = ['Long', 'Short'];

// Trading emotions list
const tradingEmotions: TradingEmotion[] = [
  'Confident',
  'Fearful',
  'Greedy',
  'Disciplined',
  'Anxious',
  'Excited',
  'Frustrated',
  'Patient',
  'Impatient',
  'Impulsive',
  'Calm',
  'Angry',
  'Hopeful',
  'Overconfident',
  'Doubtful',
  'Revenge-seeking',
  'Focused',
  'Stressed',
];

// LocalStorage keys
const LS_CONFLUENCES_KEY = 'trade-journal-saved-confluences';
const LS_SYMBOLS_KEY = 'trade-journal-saved-symbols';
const LS_TAGS_KEY = 'trade-journal-saved-tags';

function getSavedConfluences(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(LS_CONFLUENCES_KEY) || '[]');
  } catch { return []; }
}

function setSavedConfluences(items: string[]) {
  localStorage.setItem(LS_CONFLUENCES_KEY, JSON.stringify(items));
}

function getSavedSymbols(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(LS_SYMBOLS_KEY) || '[]');
  } catch { return []; }
}

function setSavedSymbols(items: string[]) {
  localStorage.setItem(LS_SYMBOLS_KEY, JSON.stringify(items));
}

function getSavedTags(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(LS_TAGS_KEY) || '[]');
  } catch { return []; }
}

function setSavedTags(items: string[]) {
  localStorage.setItem(LS_TAGS_KEY, JSON.stringify(items));
}

export function TradeForm({
  initialData,
  onSubmit,
  onCancel,
  isSubmitting = false,
}: TradeFormProps) {
  const { accounts, selectedAccountId } = useAccountContext();
  
  const [formData, setFormData] = useState<TradeFormData>({
    accountId: initialData?.accountId || selectedAccountId || '',
    symbol: initialData?.symbol || '',
    assetType: initialData?.assetType || 'Forex',
    session: initialData?.session || 'London',
    direction: initialData?.direction || undefined,
    riskAmount: initialData?.riskAmount || undefined,
    pnl: initialData?.pnl || 0,
    screenshot: initialData?.screenshot || '',
    screenshots: initialData?.screenshots || [],
    confluences: initialData?.confluences || [],
    tags: initialData?.tags || [],
    emotions: initialData?.emotions || [],
    comment: initialData?.comment || '',
    tradeDate: initialData?.tradeDate
      ? initialData.tradeDate.split('T')[0]
      : new Date().toISOString().split('T')[0],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confluenceInput, setConfluenceInput] = useState('');
  const [tagInput, setTagInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Saved confluences, symbols & tags from localStorage
  const [savedConfluences, setSavedConfluencesState] = useState<string[]>([]);
  const [savedSymbols, setSavedSymbolsState] = useState<string[]>([]);
  const [savedTags, setSavedTagsState] = useState<string[]>([]);
  const [showConfluenceSuggestions, setShowConfluenceSuggestions] = useState(false);
  const [showSymbolSuggestions, setShowSymbolSuggestions] = useState(false);
  const [showTagSuggestions, setShowTagSuggestions] = useState(false);
  const [editingConfluence, setEditingConfluence] = useState<{ index: number; value: string } | null>(null);
  const [editingSymbol, setEditingSymbol] = useState<{ index: number; value: string } | null>(null);
  const [editingTag, setEditingTag] = useState<{ index: number; value: string } | null>(null);
  const confluenceSuggestionsRef = useRef<HTMLDivElement>(null);
  const symbolSuggestionsRef = useRef<HTMLDivElement>(null);
  const tagSuggestionsRef = useRef<HTMLDivElement>(null);

  // Load saved items from localStorage on mount
  useEffect(() => {
    setSavedConfluencesState(getSavedConfluences());
    setSavedSymbolsState(getSavedSymbols());
    setSavedTagsState(getSavedTags());
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (confluenceSuggestionsRef.current && !confluenceSuggestionsRef.current.contains(e.target as Node)) {
        setShowConfluenceSuggestions(false);
        setEditingConfluence(null);
      }
      if (symbolSuggestionsRef.current && !symbolSuggestionsRef.current.contains(e.target as Node)) {
        setShowSymbolSuggestions(false);
        setEditingSymbol(null);
      }
      if (tagSuggestionsRef.current && !tagSuggestionsRef.current.contains(e.target as Node)) {
        setShowTagSuggestions(false);
        setEditingTag(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Update accountId when selectedAccountId changes (only for new trades)
  useEffect(() => {
    if (!initialData && selectedAccountId && !formData.accountId) {
      setFormData((prev) => ({ ...prev, accountId: selectedAccountId }));
    }
  }, [selectedAccountId, initialData, formData.accountId]);

  // Handle paste for screenshot
  useEffect(() => {
    const handlePaste = async (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            await handleImageUpload(file);
          }
        }
      }
    };

    document.addEventListener('paste', handlePaste);
    return () => document.removeEventListener('paste', handlePaste);
  }, []);

  const getAccountIcon = (account: TradingAccount) => {
    switch (account.accountType) {
      case 'challenge':
        return <Trophy size={16} className="text-yellow-400" />;
      case 'funded':
        return <Building2 size={16} className="text-green-400" />;
      case 'personal':
        return <User size={16} className="text-blue-400" />;
      default:
        return <Wallet size={16} className="text-slate-400" />;
    }
  };

  const handleImageUpload = async (file: File) => {
    const screenshots = formData.screenshots || [];
    if (screenshots.length >= 5) {
      alert('Maximum 5 screenshots allowed');
      return;
    }
    
    // Convert to base64
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({
        ...prev,
        screenshots: [...(prev.screenshots || []), reader.result as string],
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const screenshots = formData.screenshots || [];
    const remaining = 5 - screenshots.length;
    
    if (files.length > remaining) {
      alert(`You can only upload ${remaining} more screenshot(s)`);
      files.splice(remaining);
    }
    
    files.forEach(file => handleImageUpload(file));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.accountId) {
      newErrors.accountId = 'Please select an account';
    }

    if (!formData.symbol.trim()) {
      newErrors.symbol = 'Symbol is required';
    }

    if (!formData.tradeDate) {
      newErrors.tradeDate = 'Trade date is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    await onSubmit(formData);
  };

  const removeScreenshot = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      screenshots: (prev.screenshots || []).filter((_, i) => i !== index),
    }));
  };

  const handleAddConfluence = () => {
    if (!confluenceInput.trim()) return;
    const value = confluenceInput.trim();
    
    setFormData((prev) => ({
      ...prev,
      confluences: [...(prev.confluences || []), value],
    }));
    
    // Save to localStorage if not already saved
    if (!savedConfluences.includes(value)) {
      const updated = [...savedConfluences, value];
      setSavedConfluencesState(updated);
      setSavedConfluences(updated);
    }
    
    setConfluenceInput('');
    setShowConfluenceSuggestions(false);
  };

  const handleSelectSavedConfluence = (confluence: string) => {
    if (!(formData.confluences || []).includes(confluence)) {
      setFormData((prev) => ({
        ...prev,
        confluences: [...(prev.confluences || []), confluence],
      }));
    }
    setShowConfluenceSuggestions(false);
  };

  const handleDeleteSavedConfluence = (index: number) => {
    const updated = savedConfluences.filter((_, i) => i !== index);
    setSavedConfluencesState(updated);
    setSavedConfluences(updated);
  };

  const handleEditSavedConfluence = (index: number) => {
    setEditingConfluence({ index, value: savedConfluences[index] });
  };

  const handleSaveEditConfluence = () => {
    if (!editingConfluence || !editingConfluence.value.trim()) return;
    const updated = [...savedConfluences];
    updated[editingConfluence.index] = editingConfluence.value.trim();
    setSavedConfluencesState(updated);
    setSavedConfluences(updated);
    setEditingConfluence(null);
  };

  // Symbol CRUD helpers
  const handleDeleteSavedSymbol = (index: number) => {
    const updated = savedSymbols.filter((_, i) => i !== index);
    setSavedSymbolsState(updated);
    setSavedSymbols(updated);
  };

  const handleEditSavedSymbol = (index: number) => {
    setEditingSymbol({ index, value: savedSymbols[index] });
  };

  const handleSaveEditSymbol = () => {
    if (!editingSymbol || !editingSymbol.value.trim()) return;
    const updated = [...savedSymbols];
    updated[editingSymbol.index] = editingSymbol.value.trim();
    setSavedSymbolsState(updated);
    setSavedSymbols(updated);
    setEditingSymbol(null);
  };

  const handleRemoveConfluence = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      confluences: (prev.confluences || []).filter((_, i) => i !== index),
    }));
  };

  const handleConfluenceKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddConfluence();
    }
  };

  const handleAddTag = () => {
    if (!tagInput.trim()) return;
    const value = tagInput.trim();
    
    setFormData((prev) => ({
      ...prev,
      tags: [...(prev.tags || []), value],
    }));
    
    // Save to localStorage if not already saved
    if (!savedTags.includes(value)) {
      const updated = [...savedTags, value];
      setSavedTagsState(updated);
      setSavedTags(updated);
    }
    
    setTagInput('');
    setShowTagSuggestions(false);
  };

  const handleSelectSavedTag = (tag: string) => {
    if (!(formData.tags || []).includes(tag)) {
      setFormData((prev) => ({
        ...prev,
        tags: [...(prev.tags || []), tag],
      }));
    }
    setShowTagSuggestions(false);
  };

  const handleDeleteSavedTag = (index: number) => {
    const updated = savedTags.filter((_, i) => i !== index);
    setSavedTagsState(updated);
    setSavedTags(updated);
  };

  const handleEditSavedTag = (index: number) => {
    setEditingTag({ index, value: savedTags[index] });
  };

  const handleSaveEditTag = () => {
    if (!editingTag || !editingTag.value.trim()) return;
    const updated = [...savedTags];
    updated[editingTag.index] = editingTag.value.trim();
    setSavedTagsState(updated);
    setSavedTags(updated);
    setEditingTag(null);
  };

  const handleRemoveTag = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      tags: (prev.tags || []).filter((_, i) => i !== index),
    }));
  };

  const handleTagKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  const handleToggleEmotion = (emotion: TradingEmotion) => {
    setFormData((prev) => {
      const emotions = prev.emotions || [];
      const isSelected = emotions.includes(emotion);
      
      return {
        ...prev,
        emotions: isSelected
          ? emotions.filter((e) => e !== emotion)
          : [...emotions, emotion],
      };
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* Account Selection */}
      <div className="flex flex-col gap-2">
        <label className="block text-sm font-medium text-slate-300 ml-1">
          Account *
        </label>
        {accounts.length > 0 ? (
          <>
            <select
              value={formData.accountId}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, accountId: e.target.value }))
              }
              className={`w-full h-11 px-4 bg-slate-950/50 border ${
                errors.accountId ? 'border-red-500' : 'border-slate-700'
              } rounded-lg text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm appearance-none cursor-pointer`}
              style={{
                backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%2364748b' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                backgroundPosition: 'right 0.75rem center',
                backgroundRepeat: 'no-repeat',
                backgroundSize: '1.5em 1.5em'
              }}
            >
              <option value="">Select an account...</option>
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name} ({account.accountType === 'challenge' ? 'Challenge' : account.accountType === 'funded' ? 'Funded' : 'Personal'})
                </option>
              ))}
            </select>
            {errors.accountId && (
              <p className="text-red-400 text-sm ml-1">{errors.accountId}</p>
            )}
          </>
        ) : (
          <div className="p-4 bg-slate-950/50 border border-slate-700 rounded-lg">
            <div className="flex items-center gap-2 text-yellow-400 mb-2">
              <AlertCircle size={16} />
              <span className="text-sm font-medium">No accounts found</span>
            </div>
            <p className="text-sm text-slate-400 mb-3">
              You need to create an account before adding trades.
            </p>
            <Link
              href="/accounts"
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              <Wallet size={16} />
              Create Account
            </Link>
          </div>
        )}
      </div>

      {/* Symbol */}
      <div className="flex flex-col gap-2">
        <label className="block text-sm font-medium text-slate-300 ml-1">
          Symbol *
        </label>
        <div className="relative" ref={symbolSuggestionsRef}>
          <div className="flex gap-2">
            <input
              type="text"
              value={formData.symbol}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, symbol: e.target.value.toUpperCase() }))
              }
              onFocus={() => savedSymbols.length > 0 && setShowSymbolSuggestions(true)}
              placeholder="e.g., EURUSD, NAS100, BTCUSD"
              className={`flex-1 h-11 px-4 bg-slate-950/50 border ${errors.symbol ? 'border-red-500' : 'border-slate-700'} rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm`}
            />
            <button
              type="button"
              onClick={() => setShowSymbolSuggestions(!showSymbolSuggestions)}
              className="h-11 px-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-slate-400 hover:text-white transition-colors"
              title="Show saved symbols"
            >
              <ChevronDown size={16} />
            </button>
            {formData.symbol.trim() && !savedSymbols.includes(formData.symbol.trim()) && (
              <button
                type="button"
                onClick={() => {
                  const value = formData.symbol.trim();
                  if (value && !savedSymbols.includes(value)) {
                    const updated = [...savedSymbols, value];
                    setSavedSymbolsState(updated);
                    setSavedSymbols(updated);
                  }
                }}
                className="h-11 px-3 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 rounded-lg text-emerald-400 text-xs font-medium transition-colors whitespace-nowrap"
                title="Save symbol for future use"
              >
                Save
              </button>
            )}
          </div>

          {/* Saved symbols dropdown */}
          {showSymbolSuggestions && savedSymbols.length > 0 && (
            <div className="absolute z-20 top-full mt-1 left-0 right-0 bg-slate-800 border border-slate-700 rounded-lg shadow-xl max-h-48 overflow-y-auto custom-scrollbar">
              {savedSymbols.map((symbol, index) => (
                <div key={index} className="flex items-center justify-between px-3 py-2 hover:bg-slate-700/50 group">
                  {editingSymbol?.index === index ? (
                    <div className="flex items-center gap-2 flex-1">
                      <input
                        type="text"
                        value={editingSymbol.value}
                        onChange={(e) => setEditingSymbol({ ...editingSymbol, value: e.target.value.toUpperCase() })}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleSaveEditSymbol(); } }}
                        className="flex-1 h-7 px-2 bg-slate-900 border border-slate-600 rounded text-white text-sm"
                        autoFocus
                      />
                      <button type="button" onClick={handleSaveEditSymbol} className="text-emerald-400 hover:text-emerald-300 text-xs font-medium">Save</button>
                      <button type="button" onClick={() => setEditingSymbol(null)} className="text-slate-400 hover:text-slate-300 text-xs">Cancel</button>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setFormData((prev) => ({ ...prev, symbol }));
                          setShowSymbolSuggestions(false);
                        }}
                        className="text-sm text-white hover:text-blue-300 flex-1 text-left"
                      >
                        {symbol}
                      </button>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button type="button" onClick={() => handleEditSavedSymbol(index)} className="p-1 text-slate-400 hover:text-blue-400"><Pencil size={12} /></button>
                        <button type="button" onClick={() => handleDeleteSavedSymbol(index)} className="p-1 text-slate-400 hover:text-red-400"><Trash2 size={12} /></button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        {errors.symbol && (
          <p className="text-red-400 text-sm ml-1">{errors.symbol}</p>
        )}
      </div>

      {/* Asset Type & Session */}
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <label className="block text-sm font-medium text-slate-300 ml-1">
            Asset Type
          </label>
          <select
            value={formData.assetType}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                assetType: e.target.value as AssetType,
              }))
            }
            className="w-full h-11 px-4 bg-slate-950/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm appearance-none cursor-pointer"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%2364748b' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
              backgroundPosition: 'right 0.75rem center',
              backgroundRepeat: 'no-repeat',
              backgroundSize: '1.5em 1.5em'
            }}
          >
            {assetTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label className="block text-sm font-medium text-slate-300 ml-1">
            Session
          </label>
          <select
            value={formData.session}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                session: e.target.value as Session,
              }))
            }
            className="w-full h-11 px-4 bg-slate-950/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm appearance-none cursor-pointer"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%2364748b' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
              backgroundPosition: 'right 0.75rem center',
              backgroundRepeat: 'no-repeat',
              backgroundSize: '1.5em 1.5em'
            }}
          >
            {sessions.map((session) => (
              <option key={session} value={session}>
                {session}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Direction */}
      <div className="flex flex-col gap-2">
        <label className="block text-sm font-medium text-slate-300 ml-1">
          Direction
        </label>
        <div className="grid grid-cols-2 gap-3">
          {directions.map((dir) => {
            const isSelected = formData.direction === dir;
            const isLong = dir === 'Long';
            return (
              <button
                key={dir}
                type="button"
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    direction: prev.direction === dir ? undefined : dir,
                  }))
                }
                className={`h-11 flex items-center justify-center gap-2 rounded-lg font-medium text-sm transition-all border-2 ${
                  isSelected
                    ? isLong
                      ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-400'
                      : 'bg-red-500/15 border-red-500/50 text-red-400'
                    : 'bg-slate-950/50 border-slate-700 text-slate-400 hover:border-slate-600 hover:text-slate-300'
                }`}
              >
                {isLong ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
                {dir}
              </button>
            );
          })}
        </div>
      </div>
              setFormData((prev) => ({
                ...prev,
                session: e.target.value as Session,
              }))
            }
            className="w-full h-11 px-4 bg-slate-950/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm appearance-none cursor-pointer"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%2364748b' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
              backgroundPosition: 'right 0.75rem center',
              backgroundRepeat: 'no-repeat',
              backgroundSize: '1.5em 1.5em'
            }}
          >
            {sessions.map((session) => (
              <option key={session} value={session}>
                {session}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* PnL, Risk Amount & Date */}
      <div className="grid grid-cols-3 gap-4">
        <div className="flex flex-col gap-2">
          <label className="block text-sm font-medium text-slate-300 ml-1">
            PnL ($)
          </label>
          <input
            type="number"
            step="0.01"
            value={formData.pnl}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                pnl: parseFloat(e.target.value) || 0,
              }))
            }
            placeholder="Profit or Loss"
            className="w-full h-11 px-4 bg-slate-950/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm"
          />
          <p className="text-xs text-slate-500 ml-1">
            + for wins, - for losses
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <label className="block text-sm font-medium text-slate-300 ml-1">
            Risk ($)
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={formData.riskAmount ?? ''}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                riskAmount: e.target.value ? parseFloat(e.target.value) : undefined,
              }))
            }
            placeholder="Amount risked"
            className="w-full h-11 px-4 bg-slate-950/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm"
          />
          <p className="text-xs text-slate-500 ml-1">
            How much you risked
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <label className="block text-sm font-medium text-slate-300 ml-1">
            Trade Date *
          </label>
          <input
            type="date"
            value={formData.tradeDate}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, tradeDate: e.target.value }))
            }
            className={`w-full h-11 px-4 bg-slate-950/50 border ${errors.tradeDate ? 'border-red-500' : 'border-slate-700'} rounded-lg text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm`}
          />
          {errors.tradeDate && (
            <p className="text-red-400 text-sm ml-1">{errors.tradeDate}</p>
          )}
        </div>
      </div>

      {/* Screenshots */}
      <div className="flex flex-col gap-2">
        <label className="block text-sm font-medium text-slate-300 ml-1">
          Screenshots (Max 5)
        </label>
        
        {/* Screenshots Grid */}
        {(formData.screenshots && formData.screenshots.length > 0) && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-3">
            {formData.screenshots.map((screenshot, index) => (
              <div key={index} className="relative group">
                <img
                  src={screenshot}
                  alt={`Screenshot ${index + 1}`}
                  className="w-full h-32 object-cover rounded-lg border border-slate-700"
                />
                <button
                  type="button"
                  onClick={() => removeScreenshot(index)}
                  className="absolute top-1.5 right-1.5 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
        
        {/* Upload Button */}
        {(!formData.screenshots || formData.screenshots.length < 5) && (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-600 rounded-xl p-6 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-500/5 transition-all"
          >
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center mb-2">
                <ImageIcon className="text-blue-400" size={20} />
              </div>
              <p className="text-sm font-medium text-slate-300">
                Click to upload or paste images
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {formData.screenshots?.length || 0}/5 uploaded
              </p>
            </div>
          </div>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {/* Confluences */}
      <div className="flex flex-col gap-2">
        <label className="block text-sm font-medium text-slate-300 ml-1">
          Confluence Factors
        </label>
        
        {/* Confluence Tags */}
        {(formData.confluences && formData.confluences.length > 0) && (
          <div className="flex flex-wrap gap-2 mb-2">
            {formData.confluences.map((confluence, index) => (
              <div
                key={index}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-500/10 border border-blue-500/30 rounded-lg text-sm text-blue-300"
              >
                <span>{confluence}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveConfluence(index)}
                  className="hover:text-red-400 transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
        
        {/* Confluence Input with dropdown */}
        <div className="relative" ref={confluenceSuggestionsRef}>
          <div className="flex gap-2">
            <input
              type="text"
              value={confluenceInput}
              onChange={(e) => setConfluenceInput(e.target.value)}
              onKeyPress={handleConfluenceKeyPress}
              onFocus={() => savedConfluences.length > 0 && setShowConfluenceSuggestions(true)}
              placeholder="e.g., HTF support, Fibonacci 0.618, Supply zone"
              className="flex-1 h-11 px-4 bg-slate-950/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm"
            />
            <button
              type="button"
              onClick={() => setShowConfluenceSuggestions(!showConfluenceSuggestions)}
              className="h-11 px-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-slate-400 hover:text-white transition-colors"
              title="Show saved confluences"
            >
              <ChevronDown size={16} />
            </button>
            <button
              type="button"
              onClick={handleAddConfluence}
              className="h-11 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors text-sm"
            >
              Add
            </button>
          </div>
          
          {/* Saved confluences dropdown */}
          {showConfluenceSuggestions && savedConfluences.length > 0 && (
            <div className="absolute z-20 top-full mt-1 left-0 right-0 bg-slate-800 border border-slate-700 rounded-lg shadow-xl max-h-48 overflow-y-auto custom-scrollbar">
              <div className="px-3 py-1.5 border-b border-slate-700">
                <p className="text-xs text-slate-400 font-medium">Saved Confluences</p>
              </div>
              {savedConfluences.map((confluence, index) => {
                const alreadyAdded = (formData.confluences || []).includes(confluence);
                return (
                  <div key={index} className="flex items-center justify-between px-3 py-2 hover:bg-slate-700/50 group">
                    {editingConfluence?.index === index ? (
                      <div className="flex items-center gap-2 flex-1">
                        <input
                          type="text"
                          value={editingConfluence.value}
                          onChange={(e) => setEditingConfluence({ ...editingConfluence, value: e.target.value })}
                          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleSaveEditConfluence(); } }}
                          className="flex-1 h-7 px-2 bg-slate-900 border border-slate-600 rounded text-white text-sm"
                          autoFocus
                        />
                        <button type="button" onClick={handleSaveEditConfluence} className="text-emerald-400 hover:text-emerald-300 text-xs font-medium">Save</button>
                        <button type="button" onClick={() => setEditingConfluence(null)} className="text-slate-400 hover:text-slate-300 text-xs">Cancel</button>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => !alreadyAdded && handleSelectSavedConfluence(confluence)}
                          className={`text-sm flex-1 text-left ${alreadyAdded ? 'text-slate-500 cursor-not-allowed' : 'text-white hover:text-blue-300'}`}
                          disabled={alreadyAdded}
                        >
                          {confluence} {alreadyAdded && <span className="text-xs text-slate-500">(added)</span>}
                        </button>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button type="button" onClick={() => handleEditSavedConfluence(index)} className="p-1 text-slate-400 hover:text-blue-400"><Pencil size={12} /></button>
                          <button type="button" onClick={() => handleDeleteSavedConfluence(index)} className="p-1 text-slate-400 hover:text-red-400"><Trash2 size={12} /></button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <p className="text-xs text-slate-500 ml-1">
          Press Enter or click Add. Previously saved confluences appear in the dropdown.
        </p>
      </div>

      {/* Tags */}
      <div className="flex flex-col gap-2">
        <label className="flex items-center gap-2 text-sm font-medium text-slate-300 ml-1">
          <Tag size={16} />
          Trade Tags
        </label>
        
        {/* Tags Display */}
        {(formData.tags && formData.tags.length > 0) && (
          <div className="flex flex-wrap gap-2 mb-2">
            {formData.tags.map((tag, index) => (
              <div
                key={index}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-500/10 border border-purple-500/30 rounded-lg text-sm text-purple-300"
              >
                <span>{tag}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveTag(index)}
                  className="hover:text-red-400 transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
        
        {/* Tag Input with dropdown */}
        <div className="relative" ref={tagSuggestionsRef}>
          <div className="flex gap-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyPress={handleTagKeyPress}
              onFocus={() => savedTags.length > 0 && setShowTagSuggestions(true)}
              placeholder="e.g., BE (Breakeven), Hit Trail Stop, Revenge Trading"
              className="flex-1 h-11 px-4 bg-slate-950/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all text-sm"
            />
            <button
              type="button"
              onClick={() => setShowTagSuggestions(!showTagSuggestions)}
              className="h-11 px-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-slate-400 hover:text-white transition-colors"
              title="Show saved tags"
            >
              <ChevronDown size={16} />
            </button>
            <button
              type="button"
              onClick={handleAddTag}
              className="h-11 px-4 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition-colors text-sm"
            >
              Add Tag
            </button>
          </div>
          
          {/* Saved tags dropdown */}
          {showTagSuggestions && savedTags.length > 0 && (
            <div className="absolute z-20 top-full mt-1 left-0 right-0 bg-slate-800 border border-slate-700 rounded-lg shadow-xl max-h-48 overflow-y-auto custom-scrollbar">
              <div className="px-3 py-1.5 border-b border-slate-700">
                <p className="text-xs text-slate-400 font-medium">Saved Tags</p>
              </div>
              {savedTags.map((tag, index) => {
                const alreadyAdded = (formData.tags || []).includes(tag);
                return (
                  <div key={index} className="flex items-center justify-between px-3 py-2 hover:bg-slate-700/50 group">
                    {editingTag?.index === index ? (
                      <div className="flex items-center gap-2 flex-1">
                        <input
                          type="text"
                          value={editingTag.value}
                          onChange={(e) => setEditingTag({ ...editingTag, value: e.target.value })}
                          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleSaveEditTag(); } }}
                          className="flex-1 h-7 px-2 bg-slate-900 border border-slate-600 rounded text-white text-sm"
                          autoFocus
                        />
                        <button type="button" onClick={handleSaveEditTag} className="text-emerald-400 hover:text-emerald-300 text-xs font-medium">Save</button>
                        <button type="button" onClick={() => setEditingTag(null)} className="text-slate-400 hover:text-slate-300 text-xs">Cancel</button>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => !alreadyAdded && handleSelectSavedTag(tag)}
                          className={`text-sm flex-1 text-left ${alreadyAdded ? 'text-slate-500 cursor-not-allowed' : 'text-white hover:text-purple-300'}`}
                          disabled={alreadyAdded}
                        >
                          {tag} {alreadyAdded && <span className="text-xs text-slate-500">(added)</span>}
                        </button>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button type="button" onClick={() => handleEditSavedTag(index)} className="p-1 text-slate-400 hover:text-purple-400"><Pencil size={12} /></button>
                          <button type="button" onClick={() => handleDeleteSavedTag(index)} className="p-1 text-slate-400 hover:text-red-400"><Trash2 size={12} /></button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <p className="text-xs text-slate-500 ml-1">
          Press Enter or click Add Tag. Previously saved tags appear in the dropdown.
        </p>
      </div>

      {/* Emotions */}
      <div className="flex flex-col gap-2">
        <label className="flex items-center gap-2 text-sm font-medium text-slate-300 ml-1">
          <Heart size={16} />
          Emotions During Trade
        </label>
        
        {/* Emotions Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
          {tradingEmotions.map((emotion) => {
            const isSelected = (formData.emotions || []).includes(emotion);
            return (
              <button
                key={emotion}
                type="button"
                onClick={() => handleToggleEmotion(emotion)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  isSelected
                    ? 'bg-green-500/20 border-2 border-green-500/50 text-green-300'
                    : 'bg-slate-800/50 border-2 border-slate-700 text-slate-400 hover:border-slate-600 hover:text-slate-300'
                }`}
              >
                {emotion}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-slate-500 ml-1">
          Select multiple emotions that you felt during this trade
        </p>
      </div>

      {/* Comments */}
      <div className="flex flex-col gap-2">
        <label className="block text-sm font-medium text-slate-300 ml-1">
          Notes / Comments
        </label>
        <textarea
          value={formData.comment}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, comment: e.target.value }))
          }
          placeholder="Trade analysis, lessons learned, emotions..."
          rows={4}
          className="w-full px-4 py-3 bg-slate-950/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm resize-none"
        />
      </div>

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
          {isSubmitting ? 'Saving...' : initialData ? 'Update Trade' : 'Add Trade'}
        </button>
      </div>
    </form>
  );
}
