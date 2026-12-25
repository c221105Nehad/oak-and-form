import api from "./api";

const cartOf = (r) => r.data.data.cart;
const wishOf = (r) => r.data.data;

export const cartService = {
  get: () => api.get("/cart").then(cartOf),
  add: (body) => api.post("/cart/items", body).then(cartOf),
  update: (itemId, body) =>
    api.patch(`/cart/items/${itemId}`, body).then(cartOf),
  remove: (itemId) => api.delete(`/cart/items/${itemId}`).then(cartOf),
  applyCoupon: (code) => api.post("/cart/coupon", { code }).then(cartOf),
  removeCoupon: () => api.delete("/cart/coupon").then(cartOf),
  merge: (items) => api.post("/cart/merge", { items }).then((r) => r.data.data),
  price: (items, couponCode) =>
    api
      .post("/cart/price", { items, couponCode: couponCode || undefined })
      .then(cartOf),
};

export const wishlistService = {
  get: () => api.get("/wishlist").then(wishOf),
  add: (productId) => api.post(`/wishlist/${productId}`).then(wishOf),
  remove: (productId) => api.delete(`/wishlist/${productId}`).then(wishOf),
  moveToCart: (productId, body = {}) =>
    api.post(`/wishlist/${productId}/move-to-cart`, body).then(wishOf),
};
