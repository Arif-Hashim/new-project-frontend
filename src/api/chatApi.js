import api from './axiosClient.js';

export const chatApi = {
  conversations: () => api.get('/chat/conversations').then((r) => r.data),
  open: (userId) => api.post('/chat/conversations', { userId }).then((r) => r.data),
  messages: (id, params) => api.get(`/chat/conversations/${id}/messages`, { params }).then((r) => r.data),
  unread: () => api.get('/chat/unread').then((r) => r.data),
};
