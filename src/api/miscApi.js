import api from './axiosClient.js';
import { clean } from '../utils/format.js';

export const notificationsApi = {
  list: (params) => api.get('/notifications', { params }).then((r) => r.data),
  read: (id) => api.patch(`/notifications/${id}/read`).then((r) => r.data),
  readAll: () => api.patch('/notifications/read-all').then((r) => r.data),
};

export const reviewsApi = {
  forUser: (userId, params) => api.get(`/reviews/user/${userId}`, { params }).then((r) => r.data),
  submit: (body) => api.post('/reviews', body).then((r) => r.data),
  remove: (id) => api.delete(`/reviews/${id}`).then((r) => r.data),
};

export const reportsApi = { create: (body) => api.post('/reports', body).then((r) => r.data) };

export const adminApi = {
  stats: () => api.get('/admin/stats').then((r) => r.data),
  users: (params) => api.get('/admin/users', { params: clean(params) }).then((r) => r.data),
  toggleUser: (id, field) => api.patch(`/admin/users/${id}/${field}`).then((r) => r.data),
  reports: (params) => api.get('/admin/reports', { params }).then((r) => r.data),
  resolveReport: (id, body) => api.patch(`/admin/reports/${id}`, body).then((r) => r.data),
  deletePost: (id) => api.delete(`/admin/posts/${id}`).then((r) => r.data),
  featurePost: (id) => api.patch(`/admin/posts/${id}/feature`).then((r) => r.data),
  featureService: (id) => api.patch(`/admin/services/${id}/feature`).then((r) => r.data),
};
