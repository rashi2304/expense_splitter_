'use client';

import { useState, useEffect } from 'react';
import { X, Sparkles, Loader2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { Expense, Member, SplitMode, SplitShare, ExpenseCategory } from '@/types';

interface AddExpenseModalProps {
  members: Member[];
  onClose: () => void;
  onAdd: (expense: Expense) => void;
}

const CATEGORIES: ExpenseCategory[] = [
  'Food', 'Travel', 'Rent', 'Entertainment', 'Utilities', 'Shopping', 'Health', 'Other',
];

const CATEGORY_EMOJI: Record<ExpenseCategory, string> = {
  Food: '🍽',
  Travel: '✈',
  Rent: '🏠',
  Entertainment: '🎬',
  Utilities: '💡',
  Shopping: '🛒',
  Health: '💊',
  Other: '📌',
};

export default function AddExpenseModal({ members, onClose, onAdd }: AddExpenseModalProps) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [payerId, setPayerId] = useState(members[0]?.id ?? '');
  const [splitMode, setSplitMode] = useState<SplitMode>('equal');
  const [selectedMembers, setSelectedMembers] = useState<string[]>(members.map((m) => m.id));
  const [customAmounts, setCustomAmounts] = useState<Record<string, string>>({});
  const [customPercentages, setCustomPercentages] = useState<Record<string, string>>({});
  const [category, setCategory] = useState<ExpenseCategory>('Other');
  const [categorizing, setCategorizing] = useState(false);
  const [error, setError] = useState('');

  async function autoCategorize(desc: string) {
    if (!desc.trim()) return;
    setCategorizing(true);
    try {
      const res = await fetch('/api/categorize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: desc }),
      });
      const data = await res.json();
      if (data.category) setCategory(data.category as ExpenseCategory);
    } catch {
    } finally {
      setCategorizing(false);
    }
  }

  function toggleMember(id: string) {
    setSelectedMembers((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  }

  function getSharesFromState(): SplitShare[] {
    if (splitMode === 'equal') {
      return selectedMembers.map((id) => ({ memberId: id }));
    }
    if (splitMode === 'custom_amount') {
      return selectedMembers.map((id) => ({
        memberId: id,
        amount: parseFloat(customAmounts[id] ?? '0') || 0,
      }));
    }
    return selectedMembers.map((id) => ({
      memberId: id,
      percentage: parseFloat(customPercentages[id] ?? '0') || 0,
    }));
  }

  function validate(): string {
    if (!description.trim()) return 'Description is required.';
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) return 'Enter a valid amount.';
    if (selectedMembers.length === 0) return 'Select at least one member for split.';
    if (splitMode === 'custom_amount') {
      const total = selectedMembers.reduce(
        (sum, id) => sum + (parseFloat(customAmounts[id] ?? '0') || 0),
        0
      );
      if (Math.abs(total - amt) > 0.01) {
        return `Custom amounts must sum to ₹${amt.toFixed(2)} (currently ₹${total.toFixed(2)}).`;
      }
    }
    if (splitMode === 'custom_percentage') {
      const total = selectedMembers.reduce(
        (sum, id) => sum + (parseFloat(customPercentages[id] ?? '0') || 0),
        0
      );
      if (Math.abs(total - 100) > 0.5) {
        return `Percentages must sum to 100% (currently ${total.toFixed(1)}%).`;
      }
    }
    return '';
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }

    const expense: Expense = {
      id: uuidv4(),
      description: description.trim(),
      amount: parseFloat(amount),
      payerId,
      splitMode,
      splitShares: getSharesFromState(),
      category,
      createdAt: new Date().toISOString(),
    };
    onAdd(expense);
  }

  const numericAmount = parseFloat(amount) || 0;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg my-4">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <h2 className="text-xl font-semibold text-slate-800">Add Expense</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-lg hover:bg-slate-100">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onBlur={(e) => autoCategorize(e.target.value)}
                placeholder="e.g. Dinner at Pizza Hut"
                className="flex-1 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                autoFocus
              />
              <button
                type="button"
                onClick={() => autoCategorize(description)}
                disabled={categorizing || !description.trim()}
                className="flex items-center gap-1.5 px-3 py-2.5 bg-violet-50 hover:bg-violet-100 text-violet-600 rounded-xl transition-colors text-sm font-medium disabled:opacity-40"
                title="Auto-categorize with AI"
              >
                {categorizing ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
                AI
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Amount (₹)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Paid by</label>
              <select
                value={payerId}
                onChange={(e) => setPayerId(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Category
              {categorizing && <span className="text-violet-500 ml-2 text-xs">AI categorizing...</span>}
            </label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all border ${
                    category === cat
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-indigo-300'
                  }`}
                >
                  <span>{CATEGORY_EMOJI[cat]}</span>
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Split Mode</label>
            <div className="flex gap-2">
              {(['equal', 'custom_amount', 'custom_percentage'] as SplitMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setSplitMode(mode)}
                  className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all border ${
                    splitMode === mode
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-indigo-300'
                  }`}
                >
                  {mode === 'equal' ? 'Equal' : mode === 'custom_amount' ? 'Custom ₹' : 'Custom %'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Split Among</label>
            <div className="space-y-2">
              {members.map((m) => {
                const isSelected = selectedMembers.includes(m.id);
                const equalAmount = selectedMembers.length > 0
                  ? numericAmount / selectedMembers.length
                  : 0;

                return (
                  <div
                    key={m.id}
                    className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                      isSelected ? 'border-indigo-200 bg-indigo-50' : 'border-slate-200 bg-slate-50 opacity-60'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleMember(m.id)}
                      className="accent-indigo-600 w-4 h-4 cursor-pointer"
                    />
                    <span className="flex-1 text-sm font-medium text-slate-700">{m.name}</span>
                    {isSelected && (
                      <div className="flex items-center">
                        {splitMode === 'equal' && (
                          <span className="text-slate-500 text-sm">
                            ₹{equalAmount.toFixed(2)}
                          </span>
                        )}
                        {splitMode === 'custom_amount' && (
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={customAmounts[m.id] ?? ''}
                            onChange={(e) =>
                              setCustomAmounts((prev) => ({ ...prev, [m.id]: e.target.value }))
                            }
                            placeholder="0.00"
                            className="w-24 border border-slate-200 rounded-lg px-2 py-1 text-sm text-right focus:outline-none focus:ring-2 focus:ring-indigo-400"
                          />
                        )}
                        {splitMode === 'custom_percentage' && (
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              step="0.1"
                              value={customPercentages[m.id] ?? ''}
                              onChange={(e) =>
                                setCustomPercentages((prev) => ({
                                  ...prev,
                                  [m.id]: e.target.value,
                                }))
                              }
                              placeholder="0"
                              className="w-16 border border-slate-200 rounded-lg px-2 py-1 text-sm text-right focus:outline-none focus:ring-2 focus:ring-indigo-400"
                            />
                            <span className="text-slate-500 text-sm">%</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl border border-red-200">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-slate-200 text-slate-600 hover:bg-slate-50 px-4 py-2.5 rounded-xl transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl transition-colors font-medium"
            >
              Add Expense
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
