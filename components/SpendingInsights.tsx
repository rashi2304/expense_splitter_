'use client';

import { useState } from 'react';
import { Sparkles, Loader2, RefreshCw, TrendingUp } from 'lucide-react';
import { Expense, Member } from '@/types';

interface SpendingInsightsProps {
  expenses: Expense[];
  members: Member[];
  groupName: string;
}

export default function SpendingInsights({ expenses, members, groupName }: SpendingInsightsProps) {
  const [insights, setInsights] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetched, setFetched] = useState(false);

  async function fetchInsights() {
    setLoading(true);
    try {
      const res = await fetch('/api/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expenses, members, groupName }),
      });
      const data = await res.json();
      setInsights(data.insights ?? []);
      setFetched(true);
    } catch {
      setInsights(['Unable to generate insights. Please try again.']);
      setFetched(true);
    } finally {
      setLoading(false);
    }
  }

  const totalByCategory: Record<string, number> = {};
  for (const e of expenses) {
    totalByCategory[e.category] = (totalByCategory[e.category] ?? 0) + e.amount;
  }
  const totalSpend = expenses.reduce((sum, e) => sum + e.amount, 0);
  const topCategories = Object.entries(totalByCategory)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 4);

  const CATEGORY_EMOJI: Record<string, string> = {
    Food: '🍽', Travel: '✈', Rent: '🏠', Entertainment: '🎬',
    Utilities: '💡', Shopping: '🛒', Health: '💊', Other: '📌',
  };

  return (
    <div className="space-y-5">
      {expenses.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">
            Category Breakdown
          </h3>
          <div className="space-y-2">
            {topCategories.map(([cat, amt]) => {
              const pct = totalSpend > 0 ? (amt / totalSpend) * 100 : 0;
              return (
                <div key={cat}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-slate-700 flex items-center gap-1.5">
                      <span>{CATEGORY_EMOJI[cat] ?? '📌'}</span>
                      {cat}
                    </span>
                    <div className="text-right">
                      <span className="text-sm font-medium text-slate-700">
                        ₹{amt.toFixed(2)}
                      </span>
                      <span className="text-xs text-slate-400 ml-1.5">{pct.toFixed(0)}%</span>
                    </div>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
            <Sparkles size={14} className="text-violet-500" />
            AI Insights
          </h3>
          {fetched && (
            <button
              onClick={fetchInsights}
              disabled={loading}
              className="text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-lg hover:bg-slate-100"
              title="Refresh insights"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            </button>
          )}
        </div>

        {!fetched && !loading && (
          <button
            onClick={fetchInsights}
            disabled={expenses.length === 0}
            className="w-full flex items-center justify-center gap-2 py-4 border-2 border-dashed border-violet-200 rounded-2xl text-violet-600 hover:bg-violet-50 transition-colors font-medium disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Sparkles size={18} />
            Generate AI Insights
          </button>
        )}

        {loading && (
          <div className="flex items-center justify-center gap-3 py-8 text-violet-600">
            <Loader2 size={20} className="animate-spin" />
            <span className="text-sm font-medium">Analyzing your spending...</span>
          </div>
        )}

        {fetched && !loading && insights.length > 0 && (
          <div className="space-y-3">
            {insights.map((insight, i) => (
              <div
                key={i}
                className="flex gap-3 p-4 bg-violet-50 border border-violet-100 rounded-2xl"
              >
                <div className="flex-shrink-0 w-6 h-6 bg-violet-600 rounded-full flex items-center justify-center">
                  <TrendingUp size={12} className="text-white" />
                </div>
                <p className="text-slate-700 text-sm leading-relaxed">{insight}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
