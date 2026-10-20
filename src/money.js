// Money is kept in whole cents. These turn form input into cents and cents into text.
const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export const MAX_EXPENSE_CENTS = 1000000;

export function formatMoney(cents) {
  return dollars.format(cents / 100);
}

// "12", "12.5" and "12.50" are all fine; anything else is not an amount.
export function parseAmount(text) {
  const match = /^(\d{1,7})(?:\.(\d{1,2}))?$/.exec(text.trim().replace(/^\$/, ''));
  if (!match) return null;
  const [, whole, fraction = ''] = match;
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
}
