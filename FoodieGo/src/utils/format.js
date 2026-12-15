// utils/format.js
// Small functions that turn raw data into text for the screen.

// 120 -> "৳120.00"   (Bangladeshi Taka)
export function formatPrice(amount) {
  return `৳${Number(amount).toFixed(2)}`;
}

// The server sends dates in UTC ("2026-12-14T09:30:00.000Z"); the browser shows them
// in the viewer's own time zone, e.g. "14 Dec 2026, 3:30 pm" in Bangladesh.
export function formatDateTime(isoText) {
  return new Date(isoText).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
}

const STATUS_LABELS = {
  pending: 'Pending',
  accepted: 'Accepted',
  rejected: 'Rejected',
  preparing: 'Preparing',
  ready_for_pickup: 'Ready for pickup',
  completed: 'Completed',
  canceled: 'Canceled',
};

export function statusLabel(status) {
  return STATUS_LABELS[status] || status;
}

// The same list, in the order shown in dropdowns.
export const ORDER_STATUS_OPTIONS = Object.keys(STATUS_LABELS);

export function paymentLabel(paymentStatus) {
  return paymentStatus === 'paid' ? 'Paid' : 'Unpaid';
}
