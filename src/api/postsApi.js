import api from './axiosClient.js';
import { clean } from '../utils/format.js';

export const postsApi = {
  list: (params) => api.get('/posts', { params: clean(params) }).then((r) => r.data),
  get: (id) => api.get(`/posts/${id}`).then((r) => r.data),
  create: (formData) => api.post('/posts', formData).then((r) => r.data),
  remove: (id) => api.delete(`/posts/${id}`).then((r) => r.data),
  like: (id) => api.post(`/posts/${id}/like`).then((r) => r.data),
  bookmark: (id) => api.post(`/users/me/bookmarks/${id}`).then((r) => r.data),
  saved: (params) => api.get('/users/me/saved', { params }).then((r) => r.data),
  comments: (id) => api.get(`/posts/${id}/comments`).then((r) => r.data),
  addComment: (id, body) => api.post(`/posts/${id}/comments`, body).then((r) => r.data),
  removeComment: (id, commentId) => api.delete(`/posts/${id}/comments/${commentId}`).then((r) => r.data),
};
