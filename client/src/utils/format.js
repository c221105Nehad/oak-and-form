const priceFormat = new Intl.NumberFormat('en-BD', {
  style: 'currency',
  currency: 'BDT',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export const formatPrice = (n) => priceFormat.format(Number(n) || 0);

export const formatDate = (d) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(d));

export const formatDateTime = (d) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(d));

export const titleCase = (s = '') => String(s).replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

export const variantLabel = (v) => (v ? [v.color, v.size, v.material, v.finish].filter(Boolean).join(' · ') : '');

export const isEmail = (v = '') => /^\S+@\S+\.\S+$/.test(v.trim());
export const isPhone = (v = '') => /^\+?[\d\s-]{7,20}$/.test(v.trim());

export const passwordIssue = (v = '') => {
  if (v.length < 8) return 'Password must be at least 8 characters';
  if (!/[A-Za-z]/.test(v)) return 'Include at least one letter';
  if (!/\d/.test(v)) return 'Include at least one number';
  return '';
};