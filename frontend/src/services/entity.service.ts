import api from './api';

// Conflict Service
export const conflictService = {
  getAll: (params?: any) => api.get('/conflicts', { params }).then(r => r.data),
  getById: (id: number) => api.get(`/conflicts/${id}`).then(r => r.data),
  create: (data: any) => api.post('/conflicts', data).then(r => r.data),
  update: (id: number, data: any) => api.put(`/conflicts/${id}`, data).then(r => r.data),
  delete: (id: number) => api.delete(`/conflicts/${id}`).then(r => r.data),
  getStats: () => api.get('/conflicts/stats').then(r => r.data),
};

// Camp Service
export const campService = {
  getAll: (params?: any) => api.get('/camps', { params }).then(r => r.data),
  getById: (id: number) => api.get(`/camps/${id}`).then(r => r.data),
  create: (data: any) => api.post('/camps', data).then(r => r.data),
  update: (id: number, data: any) => api.put(`/camps/${id}`, data).then(r => r.data),
  delete: (id: number) => api.delete(`/camps/${id}`).then(r => r.data),
  getStats: () => api.get('/camps/stats').then(r => r.data),
};

// Refugee Service
export const refugeeService = {
  getAll: (params?: any) => api.get('/refugees', { params }).then(r => r.data),
  getById: (id: number) => api.get(`/refugees/${id}`).then(r => r.data),
  create: (data: any) => api.post('/refugees', data).then(r => r.data),
  update: (id: number, data: any) => api.put(`/refugees/${id}`, data).then(r => r.data),
  delete: (id: number) => api.delete(`/refugees/${id}`).then(r => r.data),
  getStats: () => api.get('/refugees/stats').then(r => r.data),
};

// Aid Service
export const aidService = {
  getAll: (params?: any) => api.get('/aid', { params }).then(r => r.data),
  getById: (id: number) => api.get(`/aid/${id}`).then(r => r.data),
  create: (data: any) => api.post('/aid', data).then(r => r.data),
  update: (id: number, data: any) => api.put(`/aid/${id}`, data).then(r => r.data),
  delete: (id: number) => api.delete(`/aid/${id}`).then(r => r.data),
  getStats: () => api.get('/aid/stats').then(r => r.data),
};

// Volunteer Service
export const volunteerService = {
  getAll: (params?: any) => api.get('/volunteers', { params }).then(r => r.data),
  getById: (id: number) => api.get(`/volunteers/${id}`).then(r => r.data),
  create: (data: any) => api.post('/volunteers', data).then(r => r.data),
  update: (id: number, data: any) => api.put(`/volunteers/${id}`, data).then(r => r.data),
  delete: (id: number) => api.delete(`/volunteers/${id}`).then(r => r.data),
  getStats: () => api.get('/volunteers/stats').then(r => r.data),
};

// NGO Service
export const ngoService = {
  getAll: (params?: any) => api.get('/ngos', { params }).then(r => r.data),
  getById: (id: number) => api.get(`/ngos/${id}`).then(r => r.data),
  create: (data: any) => api.post('/ngos', data).then(r => r.data),
  update: (id: number, data: any) => api.put(`/ngos/${id}`, data).then(r => r.data),
  delete: (id: number) => api.delete(`/ngos/${id}`).then(r => r.data),
  getStats: () => api.get('/ngos/stats').then(r => r.data),
};

// Emergency Service
export const emergencyService = {
  getAll: (params?: any) => api.get('/emergency', { params }).then(r => r.data),
  getHighPriority: () => api.get('/emergency/high-priority').then(r => r.data),
  getById: (id: number) => api.get(`/emergency/${id}`).then(r => r.data),
  create: (data: any) => api.post('/emergency', data).then(r => r.data),
  update: (id: number, data: any) => api.put(`/emergency/${id}`, data).then(r => r.data),
  delete: (id: number) => api.delete(`/emergency/${id}`).then(r => r.data),
  getStats: () => api.get('/emergency/stats').then(r => r.data),
};

// Dashboard Service
export const dashboardService = {
  getStats: () => api.get('/dashboard/stats').then(r => r.data),
  getAlerts: () => api.get('/dashboard/alerts').then(r => r.data),
  getRecentActivity: () => api.get('/dashboard/recent-activity').then(r => r.data),
  getChartData: () => api.get('/dashboard/charts').then(r => r.data),
};

// Report Service
export const reportService = {
  getSummary: () => api.get('/reports/summary').then(r => r.data),
  getConflictReport: () => api.get('/reports/conflicts').then(r => r.data),
  getCampReport: () => api.get('/reports/camps').then(r => r.data),
  getAidReport: () => api.get('/reports/aid').then(r => r.data),
  getVolunteerReport: () => api.get('/reports/volunteers').then(r => r.data),
};
