import api from "./api";

export const contentService = {
  contact: (body) => api.post("/contact", body).then((r) => r.data.message),
  subscribe: (email) =>
    api.post("/newsletter/subscribe", { email }).then((r) => r.data.message),
};
