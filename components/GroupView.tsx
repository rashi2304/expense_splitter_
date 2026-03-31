'use client';

import { useState } from 'react';
import { ArrowLeft, Plus, Users, Receipt, BarChart2, CreditCard } from 'lucide-react';
import { Group, Expense, Member } from '@/types';
import { calculateBalances, calculateSettlements } from '@/lib/balance';
import AddExpenseModal from './AddExpenseModal';
import ManageMembersModal from './ManageMembersModal';
import ExpenseList from './ExpenseList';
import BalanceSummary from './BalanceSummary';
import SpendingInsights from './SpendingInsights';

interface GroupViewProps {
  group: Group;
  onBack: () => void;
  onUpdateGroup: (group: Group) => void;
}

type Tab = 'expenses' | 'balances' | 'insights';

export default function GroupView({ group, onBack, onUpdateGroup }: GroupViewProps) {
  const [activeTab, setActiveTab] = useState<Tab>('expenses');
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showManageMembers, setShowManageMembers] = useState(false);

  const balances = calculateBalances(group.members, group.expenses);
  const settlements = calculateSettlements(balances);
  const totalSpend = group.expenses.reduce((sum, e) => sum + e.amount, 0);

  function handleAddExpense(expense: Expense) {
    const updated: Group = {
      ...group,
      expenses: [...group.expenses, expense],
    };
    onUpdateGroup(updated);
    setShowAddExpense(false);
  }

  function handleDeleteExpense(id: string) {
    const updated: Group = {
      ...group,
      expenses: group.expenses.filter((e) => e.id !== id),
    };
    onUpdateGroup(updated);
  }

  function handleUpdateMembers(members: Member[]) {
    const updated: Group = { ...group, members };
    onUpdateGroup(updated);
    setShowManageMembers(false);
  }

  const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'expenses', label: 'Expenses', icon: <Receipt size={16} /> },
    { id: 'balances', label: 'Balances', icon: <CreditCard size={16} /> },
    { id: 'insights', label: 'Insights', icon: <BarChart2 size={16} /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3 mb-4">
            <button
              onClick={onBack}
              className="text-slate-400 hover:text-slate-700 transition-colors p-2 rounded-xl hover:bg-slate-100 -ml-2"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="flex-1 min-w-0">
              <h1 className="font-bold text-slate-800 text-xl truncate">{group.name}</h1>
              <p className="text-slate-500 text-sm">
                {group.members.length} members · {group.expenses.length} expenses
              </p>
            </div>
            <button
              onClick={() => setShowManageMembers(true)}
              className="flex items-center gap-1.5 text-slate-600 hover:text-indigo-600 text-sm font-medium px-3 py-2 rounded-xl hover:bg-indigo-50 transition-colors"
            >
              <Users size={15} />
              Members
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="bg-indigo-50 rounded-xl p-3 text-center">
              <p className="text-indigo-600 font-bold text-lg">
                ₹{totalSpend.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </p>
              <p className="text-indigo-400 text-xs font-medium">Total Spent</p>
            </div>
            <div className="bg-slate-100 rounded-xl p-3 text-center">
              <p className="text-slate-700 font-bold text-lg">{group.expenses.length}</p>
              <p className="text-slate-500 text-xs font-medium">Expenses</p>
            </div>
            <div className={`rounded-xl p-3 text-center ${settlements.length === 0 ? 'bg-emerald-50' : 'bg-amber-50'}`}>
              <p className={`font-bold text-lg ${settlements.length === 0 ? 'text-emerald-600' : 'text-amber-600'}`}>
                {settlements.length === 0 ? '✓' : settlements.length}
              </p>
              <p className={`text-xs font-medium ${settlements.length === 0 ? 'text-emerald-500' : 'text-amber-500'}`}>
                {settlements.length === 0 ? 'All Settled' : 'To Settle'}
              </p>
            </div>
          </div>

          <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-white text-slate-800 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">
        {activeTab === 'expenses' && (
          <>
            <div className="flex justify-end mb-4">
              <button
                onClick={() => setShowAddExpense(true)}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl transition-colors font-medium shadow-sm"
              >
                <Plus size={18} />
                Add Expense
              </button>
            </div>
            <ExpenseList
              expenses={group.expenses}
              members={group.members}
              onDelete={handleDeleteExpense}
            />
          </>
        )}

        {activeTab === 'balances' && (
          <BalanceSummary balances={balances} settlements={settlements} />
        )}

        {activeTab === 'insights' && (
          <SpendingInsights
            expenses={group.expenses}
            members={group.members}
            groupName={group.name}
          />
        )}
      </div>

      {showAddExpense && (
        <AddExpenseModal
          members={group.members}
          onClose={() => setShowAddExpense(false)}
          onAdd={handleAddExpense}
        />
      )}

      {showManageMembers && (
        <ManageMembersModal
          group={group}
          onClose={() => setShowManageMembers(false)}
          onUpdate={handleUpdateMembers}
        />
      )}
    </div>
  );
}
