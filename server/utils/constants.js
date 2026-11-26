export const ROLES = { CUSTOMER: 'customer', ADMIN: 'admin' };

export const ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'];
export const PAYMENT_STATUSES = ['pending', 'paid', 'failed', 'refunded'];
export const PAYMENT_METHODS = ['cod', 'sslcommerz'];

export const ORDER_TRANSITIONS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['out_for_delivery', 'delivered'],
  out_for_delivery: ['delivered'],
  delivered: [],
  cancelled: [],
};
export const CUSTOMER_CANCELLABLE = ['pending', 'confirmed'];

export const FURNITURE_STYLES = ['modern', 'scandinavian', 'minimalist', 'contemporary', 'industrial', 'mid-century', 'rustic', 'classic'];
export const ROOM_TYPES = ['living-room', 'bedroom', 'dining-room', 'office', 'outdoor', 'kitchen', 'hallway'];

export const MAX_QTY_PER_ITEM = 10;
export const CURRENCY = 'BDT';