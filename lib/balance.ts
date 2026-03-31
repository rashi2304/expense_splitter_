import { Expense, Member, Balance, Settlement, SplitShare } from '@/types';

function expenseOwedAmounts(expense: Expense): Map<string, number> {
  const result = new Map<string, number>();
  const total = expense.amount;

  if (expense.splitMode === 'equal') {
    const perPerson = total / expense.splitShares.length;
    for (const share of expense.splitShares) {
      result.set(share.memberId, perPerson);
    }
  } else if (expense.splitMode === 'custom_amount') {
    for (const share of expense.splitShares) {
      result.set(share.memberId, share.amount ?? 0);
    }
  } else {
    for (const share of expense.splitShares) {
      const pct = share.percentage ?? 0;
      result.set(share.memberId, (pct / 100) * total);
    }
  }

  return result;
}

export function calculateBalances(
  members: Member[],
  expenses: Expense[]
): Balance[] {
  const netMap = new Map<string, number>();
  for (const m of members) {
    netMap.set(m.id, 0);
  }

  for (const expense of expenses) {
    const owed = expenseOwedAmounts(expense);
    const payerCurrent = netMap.get(expense.payerId) ?? 0;
    netMap.set(expense.payerId, payerCurrent + expense.amount);

    for (const [memberId, amount] of owed.entries()) {
      const current = netMap.get(memberId) ?? 0;
      netMap.set(memberId, current - amount);
    }
  }

  return members.map((m) => ({
    memberId: m.id,
    memberName: m.name,
    net: Math.round((netMap.get(m.id) ?? 0) * 100) / 100,
  }));
}

export function calculateSettlements(balances: Balance[]): Settlement[] {
  const creditors = balances
    .filter((b) => b.net > 0.005)
    .map((b) => ({ ...b, net: b.net }));
  const debtors = balances
    .filter((b) => b.net < -0.005)
    .map((b) => ({ ...b, net: Math.abs(b.net) }));

  const settlements: Settlement[] = [];

  let ci = 0;
  let di = 0;

  while (ci < creditors.length && di < debtors.length) {
    const creditor = creditors[ci];
    const debtor = debtors[di];
    const amount = Math.min(creditor.net, debtor.net);

    if (amount > 0.005) {
      settlements.push({
        fromId: debtor.memberId,
        fromName: debtor.memberName,
        toId: creditor.memberId,
        toName: creditor.memberName,
        amount: Math.round(amount * 100) / 100,
      });
    }

    creditor.net -= amount;
    debtor.net -= amount;

    if (creditor.net < 0.005) ci++;
    if (debtor.net < 0.005) di++;
  }

  return settlements;
}
