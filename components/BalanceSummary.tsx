'use client';

import { Balance, Settlement } from '@/types';
import { ArrowRight, CheckCircle, TrendingUp, TrendingDown } from 'lucide-react';

interface BalanceSummaryProps {
  balances: Balance[];
  settlements: Settlement[];
}

export default function BalanceSummary({ balances, settlements }: BalanceSummaryProps) {
  const allSettled = settlements.length === 0;

  return (
    <div className="space-y-6">
      {/* Per-member balances */}
      <div>
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">
          Member Balances
        </h3>
        <div className="space-y-2">
          {balances.map((b) => {
            const isOwed = b.net > 0.005;
            const owes = b.net < -0.005;
            const settled = Math.abs(b.net) <= 0.005;

            return (
              <div
                key={b.memberId}
                className="flex items-center justify-between p-4 rounded-2xl border border-slate-200 bg-white"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    isOwed ? 'bg-emerald-50' : owes ? 'bg-red-50' : 'bg-slate-50'
                  }`}>
                    {isOwed ? (
                      <TrendingUp size={18} className="text-emerald-600" />
                    ) : owes ? (
                      <TrendingDown size={18} className="text-red-500" />
                    ) : (
                      <CheckCircle size={18} className="text-slate-400" />
                    )}
                  </div>
                  <span className="font-medium text-slate-800">{b.memberName}</span>
                </div>
                <div className="text-right">
                  {settled ? (
                    <span className="text-slate-400 text-sm font-medium">Settled</span>
                  ) : (
                    <>
                      <p className={`font-bold ${isOwed ? 'text-emerald-600' : 'text-red-500'}`}>
                        {isOwed ? '+' : ''}₹{Math.abs(b.net).toFixed(2)}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {isOwed ? 'is owed' : 'owes'}
                      </p>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Settlement plan */}
      <div>
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">
          Settlement Plan
        </h3>
        {allSettled ? (
          <div className="flex items-center gap-3 p-5 bg-emerald-50 border border-emerald-200 rounded-2xl">
            <CheckCircle size={22} className="text-emerald-500 flex-shrink-0" />
            <div>
              <p className="font-semibold text-emerald-700">All settled up!</p>
              <p className="text-emerald-600 text-sm mt-0.5">
                Everyone&apos;s balances are zero. No payments needed.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {settlements.map((s, i) => (
              <div
                key={i}
                className="flex items-center gap-3 p-4 bg-white border border-slate-200 rounded-2xl"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-slate-800">{s.fromName}</span>
                    <ArrowRight size={16} className="text-indigo-500 flex-shrink-0" />
                    <span className="font-semibold text-slate-800">{s.toName}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {s.fromName} pays {s.toName}
                  </p>
                </div>
                <span className="text-indigo-600 font-bold text-lg flex-shrink-0">
                  ₹{s.amount.toFixed(2)}
                </span>
              </div>
            ))}
            <p className="text-xs text-slate-400 text-center pt-1">
              {settlements.length} transaction{settlements.length !== 1 ? 's' : ''} to settle all debts
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
