// utils/money.js
// Money is added up in whole "paisa" (cents) instead of decimals.
// Reason: in JavaScript 0.1 + 0.2 = 0.30000000000000004. With integers
// (10 + 20 = 30) totals on receipts are always exact.

export function toCents(amount) {
  return Math.round(Number(amount) * 100);
}

export function fromCents(cents) {
  return cents / 100;
}
