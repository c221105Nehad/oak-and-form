import api from './api';

export const accountService = {
  updateProfile: (body) => api.put('/users/me', body).then((r) => r.data.data.user),
  uploadAvatar: (file) => {
    const form = new FormData();
    form.append('image', file);
    return api.post('/users/me/avatar', form).then((r) => r.data.data.user);
  },
  addAddress: (body) => api.post('/users/me/addresses', body).then((r) => r.data.data.addresses),
  updateAddress: (id, body) => api.put(`/users/me/addresses/${id}`, body).then((r) => r.data.data.addresses),
  deleteAddress: (id) => api.delete(`/users/me/addresses/${id}`).then((r) => r.data.data.addresses),
};