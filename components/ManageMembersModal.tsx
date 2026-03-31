'use client';

import { useState } from 'react';
import { X, Plus, Trash2, AlertTriangle } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { Member, Group } from '@/types';

interface ManageMembersModalProps {
  group: Group;
  onClose: () => void;
  onUpdate: (members: Member[]) => void;
}

export default function ManageMembersModal({ group, onClose, onUpdate }: ManageMembersModalProps) {
  const [members, setMembers] = useState<Member[]>([...group.members]);
  const [newName, setNewName] = useState('');

  function addMember() {
    const name = newName.trim();
    if (!name || members.some((m) => m.name.toLowerCase() === name.toLowerCase())) return;
    setMembers((prev) => [...prev, { id: uuidv4(), name }]);
    setNewName('');
  }

  function removeMember(id: string) {
    // Check if member is referenced in any expense
    const isUsed = group.expenses.some(
      (e) => e.payerId === id || e.splitShares.some((s) => s.memberId === id)
    );
    if (isUsed) return; // Don't remove, show message
    setMembers((prev) => prev.filter((m) => m.id !== id));
  }

  function isMemberUsed(id: string): boolean {
    return group.expenses.some(
      (e) => e.payerId === id || e.splitShares.some((s) => s.memberId === id)
    );
  }

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <h2 className="text-xl font-semibold text-slate-800">Manage Members</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-lg hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addMember(); } }}
              placeholder="New member name"
              className="flex-1 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              autoFocus
            />
            <button
              onClick={addMember}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl transition-colors"
            >
              <Plus size={18} />
            </button>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {members.map((m) => {
              const used = isMemberUsed(m.id);
              return (
                <div
                  key={m.id}
                  className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-3"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-slate-700 font-medium">{m.name}</span>
                    {used && (
                      <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <AlertTriangle size={11} />
                        in use
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => removeMember(m.id)}
                    disabled={used || members.length <= 2}
                    className="text-slate-300 hover:text-red-500 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                    title={used ? 'Cannot remove: member has expenses' : 'Remove member'}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={onClose}
              className="flex-1 border border-slate-200 text-slate-600 hover:bg-slate-50 px-4 py-2.5 rounded-xl transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              onClick={() => onUpdate(members)}
              disabled={members.length < 2}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white px-4 py-2.5 rounded-xl transition-colors font-medium"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
