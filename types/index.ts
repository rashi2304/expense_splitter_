export type ExpenseCategory =
  | 'Food'
  | 'Travel'
  | 'Rent'
  | 'Entertainment'
  | 'Utilities'
  | 'Shopping'
  | 'Health'
  | 'Other';

export type SplitMode = 'equal' | 'custom_amount' | 'custom_percentage';

export interface Member {
  id: string;
  name: string;
}

export interface SplitShare {
  memberId: string;
  amount?: number;
  percentage?: number;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  payerId: string;
  splitMode: SplitMode;
  splitShares: SplitShare[];
  category: ExpenseCategory;
  createdAt: string;
}

export interface Group {
  id: string;
  name: string;
  members: Member[];
  expenses: Expense[];
  createdAt: string;
}

// Net balance per member (positive = owed money, negative = owes money)
export interface Balance {
  memberId: string;
  memberName: string;
  net: number;
}

// Simplified settlement transaction
export interface Settlement {
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  amount: number;
}
