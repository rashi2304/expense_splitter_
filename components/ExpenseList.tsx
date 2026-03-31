'use client';

import { Expense, Member, ExpenseCategory } from '@/types';
import { Trash2, Receipt } from 'lucide-react';

interface ExpenseListProps {
  expenses: Expense[];
  members: Member[];
  onDelete: (id: string) => void;
}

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

const CATEGORY_COLOR: Record<ExpenseCategory, string> = {
  Food: 'bg-orange-50 text-orange-600',
  Travel: 'bg-blue-50 text-blue-600',
  Rent: 'bg-purple-50 text-purple-600',
  Entertainment: 'bg-pink-50 text-pink-600',
  Utilities: 'bg-yellow-50 text-yellow-600',
  Shopping: 'bg-green-50 text-green-600',
  Health: 'bg-red-50 text-red-600',
  Other: 'bg-slate-100 text-slate-600',
};

const SPLIT_MODE_LABEL = {
  equal: 'Equal split',
  custom_amount: 'Custom amounts',
  custom_percentage: 'Custom %',
};

export default function ExpenseList({ expenses, members, onDelete }: ExpenseListProps) {
  const memberMap = new Map(members.map((m) => [m.id, m.name]));

  if (expenses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
          <Receipt size={28} className="text-slate-400" />
        </div>
        <p className="text-slate-500 font-medium">No expenses yet</p>
        <p className="text-slate-400 text-sm mt-1">Add your first expense to get started</p>
      </div>
    );
  }

  const sortedExpenses = [...expenses].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="space-y-3">
      {sortedExpenses.map((expense) => {
        const payerName = memberMap.get(expense.payerId) ?? 'Unknown';
        const splitCount = expense.splitShares.length;

        return (
          <div
            key={expense.id}
            className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-slate-300 transition-all"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-lg ${CATEGORY_COLOR[expense.category]}`}>
                  {CATEGORY_EMOJI[expense.category]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-800 truncate">{expense.description}</p>
                  <div className="flex items-center flex-wrap gap-2 mt-1">
                    <span className="text-sm text-slate-500">
                      Paid by <span className="font-medium text-slate-700">{payerName}</span>
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${CATEGORY_COLOR[expense.category]}`}>
                      {expense.category}
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="text-xs text-slate-400">{SPLIT_MODE_LABEL[expense.splitMode]}</span>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {expense.splitShares.map((share) => {
                      const name = memberMap.get(share.memberId) ?? 'Unknown';
                      let shareLabel = '';
                      if (expense.splitMode === 'equal') {
                        shareLabel = `₹${(expense.amount / splitCount).toFixed(2)}`;
                      } else if (expense.splitMode === 'custom_amount') {
                        shareLabel = `₹${(share.amount ?? 0).toFixed(2)}`;
                      } else {
                        shareLabel = `${share.percentage ?? 0}%`;
                      }
                      return (
                        <span key={share.memberId} className="text-xs bg-slate-50 text-slate-600 px-2 py-0.5 rounded-full border border-slate-200">
                          {name}: {shareLabel}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <span className="text-xl font-bold text-slate-800">
                  ₹{expense.amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <button
                  onClick={() => onDelete(expense.id)}
                  className="text-slate-300 hover:text-red-500 transition-colors p-1.5 rounded-lg hover:bg-red-50"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-2 ml-13">
              {new Date(expense.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric', month: 'short', year: 'numeric',
              })}
            </p>
          </div>
        );
      })}
    </div>
  );
}
