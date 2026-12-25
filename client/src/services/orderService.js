import api from "./api";

export const orderService = {
  create: (payload) => api.post("/orders", payload).then((r) => r.data.data),
  list: (params) => api.get("/orders", { params }).then((r) => r.data),
  get: (id) => api.get(`/orders/${id}`).then((r) => r.data.data.order),
  cancel: (id, reason) =>
    api
      .patch(`/orders/${id}/cancel`, { reason })
      .then((r) => r.data.data.order),
  paymentMethods: () => api.get("/payments/methods").then((r) => r.data.data),
  initPayment: (orderId) =>
    api
      .post("/payments/sslcommerz/init", { orderId })
      .then((r) => r.data.data.gatewayUrl),
};
