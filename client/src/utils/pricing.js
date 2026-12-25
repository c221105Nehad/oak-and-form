// Display-only. The server always recalculates real prices.
export const getDisplayPrice = (product, variant) => {
  const base = product.price + (variant?.priceAdjustment || 0);
  const discountPercent = product.discountPercent || 0;
  return {
    original: base,
    current: Math.round(base * (1 - discountPercent / 100) * 100) / 100,
    discountPercent,
  };
};