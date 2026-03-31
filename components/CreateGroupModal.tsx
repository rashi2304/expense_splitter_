'use client';

import { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { Group, Member } from '@/types';

interface CreateGroupModalProps {
  onClose: () => void;
  onCreate: (group: Group) => void;
}

export default function CreateGroupModal({ onClose, onCreate }: CreateGroupModalProps) {
  const [groupName, setGroupName] = useState('');
  const [memberName, setMemberName] = useState('');
  const [members, setMembers] = useState<Member[]>([]);

  function addMember() {
    const name = memberName.trim();
    if (!name || members.some((m) => m.name.toLowerCase() === name.toLowerCase())) return;
    setMembers((prev) => [...prev, { id: uuidv4(), name }]);
    setMemberName('');
  }

  function removeMember(id: string) {
    setMembers((prev) => prev.filter((m) => m.id !== id));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const name = groupName.trim();
    if (!name) return;

    // Auto-add any pending member name in the input field
    let finalMembers = members;
    const pendingName = memberName.trim();
    if (pendingName && !members.some((m) => m.name.toLowerCase() === pendingName.toLowerCase())) {
      finalMembers = [...members, { id: uuidv4(), name: pendingName }];
      setMembers(finalMembers);
      setMemberName('');
    }

    if (finalMembers.length < 2) return;

    const group: Group = {
      id: uuidv4(),
      name,
      members: finalMembers,
      expenses: [],
      createdAt: new Date().toISOString(),
    };
    onCreate(group);
  }

  // Count pending input as a potential member for enabling the button
  const pendingCount = memberName.trim() && !members.some((m) => m.name.toLowerCase() === memberName.trim().toLowerCase()) ? 1 : 0;
  const canSubmit = groupName.trim().length > 0 && members.length + pendingCount >= 2;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <h2 className="text-xl font-semibold text-slate-800">Create New Group</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-lg hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Group Name
            </label>
            <input
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="e.g. Goa Trip, Flat Expenses"
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Add Members <span className="text-slate-400 font-normal">(minimum 2)</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={memberName}
                onChange={(e) => setMemberName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addMember();
                  }
                }}
                placeholder="Enter member name"
                className="flex-1 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
              <button
                type="button"
                onClick={addMember}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl transition-colors flex items-center gap-1 font-medium"
              >
                <Plus size={16} />
              </button>
            </div>

            {members.length > 0 && (
              <div className="mt-3 space-y-2">
                {members.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-2.5"
                  >
                    <span className="text-slate-700 text-sm font-medium">{m.name}</span>
                    <button
                      type="button"
                      onClick={() => removeMember(m.id)}
                      className="text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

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
              disabled={!canSubmit}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white px-4 py-2.5 rounded-xl transition-colors font-medium"
            >
              Create Group
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
