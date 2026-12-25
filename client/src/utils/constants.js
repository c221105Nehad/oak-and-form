export const MAX_QTY = 10;
// Keep in sync with FREE_SHIPPING_THRESHOLD / SHIPPING_FLAT_RATE in server/.env
export const FREE_SHIPPING_THRESHOLD = 50000;

export const CONTACT = {
  email: 'hello@oakandform.example',
  phone: '+880 1700-000000',
  address: 'Oak & Form Studio, Chattogram, Bangladesh',
  hours: 'Sat - Thu, 10:00 - 19:00',
};

export const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'best-selling', label: 'Best Selling' },
  { value: 'rating', label: 'Highest Rated' },
];

export const ORDER_STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'];