'use client';

import { Group } from '@/types';
import { Users, Trash2, ArrowRight } from 'lucide-react';

interface GroupCardProps {
  group: Group;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function GroupCard({ group, onSelect, onDelete }: GroupCardProps) {
  const totalExpenses = group.expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-indigo-300 hover:shadow-md transition-all duration-200 group">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-semibold text-slate-800 text-lg leading-tight">{group.name}</h3>
          <p className="text-slate-500 text-sm mt-0.5">
            {group.members.length} member{group.members.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(group.id);
          }}
          className="text-slate-300 hover:text-red-500 transition-colors p-1 rounded-lg hover:bg-red-50"
          aria-label="Delete group"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <div className="flex items-center gap-2 flex-wrap mb-4">
        {group.members.slice(0, 4).map((m) => (
          <span
            key={m.id}
            className="inline-flex items-center gap-1 bg-slate-100 text-slate-600 text-xs px-2 py-1 rounded-full"
          >
            {m.name}
          </span>
        ))}
        {group.members.length > 4 && (
          <span className="text-slate-400 text-xs">+{group.members.length - 4} more</span>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-slate-400">Total expenses</p>
          <p className="text-indigo-600 font-semibold text-lg">
            ₹{totalExpenses.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
        <button
          onClick={() => onSelect(group.id)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm px-4 py-2 rounded-xl transition-colors font-medium"
        >
          Open <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}
