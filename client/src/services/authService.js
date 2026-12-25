import api from "./api";

export const authService = {
  me: () => api.get("/auth/me").then((r) => r.data.data.user),
  login: (body) => api.post("/auth/login", body).then((r) => r.data.data.user),
  register: (body) =>
    api.post("/auth/register", body).then((r) => r.data.data.user),
  logout: () => api.post("/auth/logout"),
  forgotPassword: (email) =>
    api.post("/auth/forgot-password", { email }).then((r) => r.data),
  resetPassword: (token, password) =>
    api
      .post(`/auth/reset-password/${token}`, { password })
      .then((r) => r.data.data.user),
  changePassword: (body) =>
    api.patch("/auth/change-password", body).then((r) => r.data),
};
