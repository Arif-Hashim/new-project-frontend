import api from './axiosClient.js';

export const authApi = {
  login: (body) => api.post('/auth/login', body).then((r) => r.data),
  register: (body) => api.post('/auth/register', body).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
  updateProfile: (formData) => api.patch('/users/me/profile', formData).then((r) => r.data),
  setAvailability: (availabilityStatus) => api.patch('/users/me/availability', { availabilityStatus }).then((r) => r.data),
};
