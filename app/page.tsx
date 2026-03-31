'use client';

import { useState, useEffect } from 'react';
import { Plus, SplitSquareVertical } from 'lucide-react';
import { Group } from '@/types';
import { loadGroups, saveGroups, updateGroup, deleteGroup } from '@/lib/storage';
import GroupCard from '@/components/GroupCard';
import CreateGroupModal from '@/components/CreateGroupModal';
import GroupView from '@/components/GroupView';

export default function Home() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setGroups(loadGroups());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveGroups(groups);
  }, [groups, hydrated]);

  function handleCreateGroup(group: Group) {
    setGroups((prev) => [...prev, group]);
    setShowCreateGroup(false);
    setSelectedGroupId(group.id);
  }

  function handleDeleteGroup(id: string) {
    if (!confirm('Delete this group and all its expenses? This cannot be undone.')) return;
    if (selectedGroupId === id) setSelectedGroupId(null);
    setGroups((prev) => deleteGroup(prev, id));
  }

  function handleUpdateGroup(updated: Group) {
    setGroups((prev) => updateGroup(prev, updated));
  }

  const selectedGroup = groups.find((g) => g.id === selectedGroupId);

  if (selectedGroup) {
    return (
      <GroupView
        group={selectedGroup}
        onBack={() => setSelectedGroupId(null)}
        onUpdateGroup={handleUpdateGroup}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center">
                <SplitSquareVertical size={22} className="text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-800">Expense Splitter</h1>
                <p className="text-slate-500 text-sm">Split smarter with AI</p>
              </div>
            </div>
            <button
              onClick={() => setShowCreateGroup(true)}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl transition-colors font-medium shadow-sm text-sm"
            >
              <Plus size={18} />
              New Group
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8">
        {!hydrated ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : groups.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center mx-auto mb-5">
              <SplitSquareVertical size={36} className="text-indigo-400" />
            </div>
            <h2 className="text-xl font-semibold text-slate-700 mb-2">No groups yet</h2>
            <p className="text-slate-500 mb-6 max-w-xs mx-auto">
              Create a group for your trip, flatmates, or any shared expenses.
            </p>
            <button
              onClick={() => setShowCreateGroup(true)}
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl transition-colors font-medium shadow-sm"
            >
              <Plus size={20} />
              Create your first group
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold text-slate-700">
                Your Groups
                <span className="ml-2 bg-slate-200 text-slate-600 text-xs px-2 py-0.5 rounded-full font-medium">
                  {groups.length}
                </span>
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {groups.map((group) => (
                <GroupCard
                  key={group.id}
                  group={group}
                  onSelect={setSelectedGroupId}
                  onDelete={handleDeleteGroup}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {showCreateGroup && (
        <CreateGroupModal
          onClose={() => setShowCreateGroup(false)}
          onCreate={handleCreateGroup}
        />
      )}
    </div>
  );
}
