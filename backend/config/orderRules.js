// config/orderRules.js
// Limits that protect the server from silly or abusive orders.
// (The React cart uses the same numbers for its + / - buttons, but the
//  server always re-checks them: never trust the browser.)

export const MAX_QUANTITY_PER_ITEM = 20; // e.g. at most 20 samosa lines of one dish
export const MAX_DIFFERENT_ITEMS = 30; // at most 30 different dishes per receipt

// Allowed values for orders.order_status / orders.payment_status (same as the MySQL ENUMs).
export const ORDER_STATUSES = [
  'pending',
  'accepted',
  'rejected',
  'preparing',
  'ready_for_pickup',
  'completed',
  'canceled',
];
export const PAYMENT_STATUSES = ['unpaid', 'paid'];
