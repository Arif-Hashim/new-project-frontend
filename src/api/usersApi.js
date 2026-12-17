import api from './axiosClient.js';
import { clean } from '../utils/format.js';

export const usersApi = {
  list: (params) => api.get('/users', { params: clean(params) }).then((r) => r.data),
  get: (username) => api.get(`/users/${username}`).then((r) => r.data),
};
