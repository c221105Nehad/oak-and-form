import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    error.userMessage =
      error.response?.data?.message ||
      (error.request ? 'Cannot reach the server. Please check your connection.' : 'Something went wrong.');
    error.fieldErrors = Object.fromEntries(
      (error.response?.data?.errors || []).filter((e) => e.field).map((e) => [e.field, e.message])
    );
    return Promise.reject(error);
  }
);

export const cleanParams = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined));

export default api;