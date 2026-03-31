import { Group } from '@/types';

const STORAGE_KEY = 'expense_splitter_groups';

export function loadGroups(): Group[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveGroups(groups: Group[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(groups));
}

export function getGroup(groups: Group[], id: string): Group | undefined {
  return groups.find((g) => g.id === id);
}

export function updateGroup(groups: Group[], updated: Group): Group[] {
  return groups.map((g) => (g.id === updated.id ? updated : g));
}

export function deleteGroup(groups: Group[], id: string): Group[] {
  return groups.filter((g) => g.id !== id);
}
