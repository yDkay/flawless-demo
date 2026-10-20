// Each user has a spending limit in cents. Used is what counts against it.
export function usedCents(expenses) {
  return expenses
    .filter((e) => e.status !== 'Rejected')
    .reduce((sum, e) => sum + e.amountCents, 0);
}

export function leftCents(user, expenses) {
  return Math.max(0, user.limitCents - usedCents(expenses));
}

export function fitsLimit(user, expenses, amountCents) {
  return usedCents(expenses) + amountCents <= user.limitCents;
}
