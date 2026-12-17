import api from './axiosClient.js';
import { clean } from '../utils/format.js';

export const servicesApi = {
  list: (params) => api.get('/services', { params: clean(params) }).then((r) => r.data),
  get: (id) => api.get(`/services/${id}`).then((r) => r.data),
  create: (fd) => api.post('/services', fd).then((r) => r.data),
  update: (id, fd) => api.patch(`/services/${id}`, fd).then((r) => r.data),
  remove: (id) => api.delete(`/services/${id}`).then((r) => r.data),
  inquire: (id) => api.post(`/services/${id}/inquire`).then((r) => r.data),
};

export const jobsApi = {
  list: (params) => api.get('/jobs', { params: clean(params) }).then((r) => r.data),
  get: (id) => api.get(`/jobs/${id}`).then((r) => r.data),
  create: (body) => api.post('/jobs', body).then((r) => r.data),
  setStatus: (id, status) => api.patch(`/jobs/${id}/status`, { status }).then((r) => r.data),
  remove: (id) => api.delete(`/jobs/${id}`).then((r) => r.data),
  apply: (id, body) => api.post(`/jobs/${id}/apply`, body).then((r) => r.data),
  applications: (id, params) => api.get(`/jobs/${id}/applications`, { params: clean(params || {}) }).then((r) => r.data),
  setApplicationStatus: (appId, status) => api.patch(`/jobs/applications/${appId}/status`, { status }).then((r) => r.data),
  myApplications: () => api.get('/jobs/applications/mine').then((r) => r.data),
};
