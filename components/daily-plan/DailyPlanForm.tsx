// ============================================
// DAILY PLAN FORM COMPONENT
// ============================================

'use client';

import { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, CheckCircle2, Circle, Check } from 'lucide-react';
import { DailyPlan, PlanItem } from '@/types';
import { v4 as uuidv4 } from 'uuid';

interface DailyPlanFormProps {
  existingPlan?: DailyPlan | null;
  selectedDate: string; // YYYY-MM-DD
  onSave: (items: PlanItem[], notes?: string) => void;
  saving?: boolean;
}

export function DailyPlanForm({
  existingPlan,
  selectedDate,
  onSave,
  saving = false,
}: DailyPlanFormProps) {
  const [items, setItems] = useState<PlanItem[]>([]);
  const [notes, setNotes] = useState('');
  const [newItemText, setNewItemText] = useState('');
  const [justSaved, setJustSaved] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Load existing plan items
  useEffect(() => {
    if (existingPlan) {
      setItems(existingPlan.items);
      setNotes(existingPlan.notes || '');
    } else {
      setItems([]);
      setNotes('');
    }
  }, [existingPlan, selectedDate]);

  // Auto-save helper — saves items to IndexedDB and shows feedback
  const autoSave = (updatedItems: PlanItem[], updatedNotes?: string) => {
    onSave(updatedItems, updatedNotes ?? notes);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 1500);
  };

  const addItem = () => {
    if (!newItemText.trim()) return;

    const newItem: PlanItem = {
      id: uuidv4(),
      text: newItemText.trim(),
      completed: false,
    };

    const updatedItems = [...items, newItem];
    setItems(updatedItems);
    setNewItemText('');
    autoSave(updatedItems);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addItem();
    }
  };

  const removeItem = (itemId: string) => {
    const updatedItems = items.filter((item) => item.id !== itemId);
    setItems(updatedItems);
    autoSave(updatedItems);
  };

  const toggleItem = (itemId: string) => {
    const updatedItems = items.map((item) =>
      item.id === itemId ? { ...item, completed: !item.completed } : item
    );
    setItems(updatedItems);
    autoSave(updatedItems);
  };

  // Scroll into view when date changes (from grid click)
  useEffect(() => {
    containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [selectedDate]);

  const allChecked = items.length > 0 && items.every((item) => item.completed);
  const checkedCount = items.filter((item) => item.completed).length;

  return (
    <div ref={containerRef} className="card p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">Daily Plan</h3>
          <p className="text-sm text-slate-400 mt-0.5">
            {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Auto-save indicator */}
          {justSaved && (
            <div className="flex items-center gap-1 text-xs text-emerald-400 animate-fade-in">
              <Check size={14} />
              <span>Saved</span>
            </div>
          )}
          {items.length > 0 && (
            <div
              className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                allChecked
                  ? 'bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-500/30'
                  : 'bg-slate-700/50 text-slate-400 ring-1 ring-slate-600/30'
              }`}
            >
              {checkedCount}/{items.length} completed
            </div>
          )}
        </div>
      </div>

      {/* Add new item */}
      <div className="flex gap-2">
        <input
          type="text"
          value={newItemText}
          onChange={(e) => setNewItemText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add a plan item... (e.g., Trade only on New York session)"
          className="input-field flex-1"
        />
        <button
          onClick={addItem}
          disabled={!newItemText.trim()}
          className="px-5 py-2.5 flex items-center gap-1.5 rounded-lg font-semibold text-white bg-blue-600 hover:bg-blue-500 active:bg-blue-700 shadow-lg shadow-blue-500/25 transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed disabled:shadow-none"
        >
          <Plus size={18} />
          <span className="hidden sm:inline">Add</span>
        </button>
      </div>

      {/* Plan items list */}
      {items.length > 0 ? (
        <div className="space-y-2">
          {items.map((item, index) => (
            <div
              key={item.id}
              className={`flex items-center gap-3 p-3 rounded-lg border transition-all duration-200 ${
                item.completed
                  ? 'bg-emerald-500/10 border-emerald-500/20'
                  : 'bg-slate-800/50 border-slate-700/50 hover:border-slate-600/50'
              }`}
            >
              {/* Checkbox */}
              <button
                onClick={() => toggleItem(item.id)}
                className="shrink-0 transition-colors duration-200"
              >
                {item.completed ? (
                  <CheckCircle2
                    size={22}
                    className="text-emerald-400"
                  />
                ) : (
                  <Circle
                    size={22}
                    className="text-slate-500 hover:text-slate-300"
                  />
                )}
              </button>

              {/* Item text */}
              <span
                className={`flex-1 text-sm transition-all duration-200 ${
                  item.completed
                    ? 'text-slate-400 line-through'
                    : 'text-white'
                }`}
              >
                {item.text}
              </span>

              {/* Delete button */}
              <button
                onClick={() => removeItem(item.id)}
                className="shrink-0 p-1 rounded text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-slate-500">
          <p className="text-sm">No plan items yet.</p>
          <p className="text-xs mt-1">
            Add your trading goals for the day above.
          </p>
        </div>
      )}

      {/* Notes / Comments */}
      <div className="space-y-2 border-t border-slate-700/30 pt-4">
        <label className="text-sm font-medium text-slate-300">
          Daily Notes / Comments
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          onBlur={() => autoSave(items, notes)}
          placeholder="Market observations, mental state, key levels to watch..."
          rows={3}
          className="w-full px-4 py-3 bg-slate-950/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm resize-none"
        />
        <p className="text-xs text-slate-500">
          Auto-saves when you click away
        </p>
      </div>
    </div>
  );
}
