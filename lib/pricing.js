// PLACED OUTDOOR — Locked pricing math. Do not change without Notebook update.
// Price = (Base + Options + Delivery) * Qty * 1.15 HST
// Deposit = Subtotal * 0.30 (PRE-TAX)
export const HST_RATE = 0.15;
export const DEPOSIT_RATE = 0.30;
export const BASE_PRICES = {
  '8x10': 4499,
  '10x12': 5899,
  '10x16': 7499,
  '12x16': 8999,
  '18x10-full-station': 9999,
};
export function calcQuote({ base, options = 0, delivery = 0, qty = 1 }) {
  const subtotal = (base + options + delivery) * qty;
  const hst = Math.round(subtotal * HST_RATE * 100) / 100;
  const total = Math.round((subtotal + hst) * 100) / 100;
  const deposit = Math.round(subtotal * DEPOSIT_RATE * 100) / 100;
  const balance = Math.round((total - deposit) * 100) / 100;
  return { subtotal, hst, total, deposit, balance, hstRate: HST_RATE };
}
