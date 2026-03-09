import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

// 请求拦截器 - 自动带上 token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截器 - 处理 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth API
export const authAPI = {
  login: (username, password) => api.post('/auth/login', { username, password }),
  getMe: () => api.get('/auth/me'),
};

// Checkin API
export const checkinAPI = {
  punch: (task_desc) => api.post('/checkin/punch', { task_desc }),
  updateTask: (task_desc) => api.post('/checkin/update-task', { task_desc }),
  upload: (formData) => api.post('/checkin/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getToday: () => api.get('/checkin/today'),
  getHistory: (page = 1) => api.get(`/checkin/history?page=${page}`),
  getScreenshots: (date) => api.get(`/checkin/screenshots/${date}`),
};

// Admin API
export const adminAPI = {
  getEmployees: () => api.get('/admin/employees'),
  getRecords: (params) => api.get('/admin/records', { params }),
  getScreenshots: (checkinId) => api.get(`/admin/screenshots/${checkinId}`),
  getDailySummary: (date) => api.get('/admin/daily-summary', { params: { date } }),
};

export default api;
