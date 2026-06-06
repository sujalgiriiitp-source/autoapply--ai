// =============================================
// AutoApply AI — API Client (Axios)
// =============================================

import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor — attach auth token
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Response interceptor — handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // If 401 and not already retried, try refreshing token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const { data } = await axios.post(`${API_BASE}/auth/refresh`, { refreshToken });
          
          if (data.success) {
            localStorage.setItem('accessToken', data.data.accessToken);
            localStorage.setItem('refreshToken', data.data.refreshToken);
            originalRequest.headers.Authorization = `Bearer ${data.data.accessToken}`;
            return api(originalRequest);
          }
        }
      } catch {
        // Refresh failed — clear tokens and redirect to login
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
      }
    }
    
    return Promise.reject(error);
  }
);

// ---- API Helper Functions ----

export const authApi = {
  register: (data: { phone: string; password: string; email?: string }) =>
    api.post('/auth/register', data),
  login: (data: { phoneOrEmail: string; password: string }) =>
    api.post('/auth/login', data),
  verifyOTP: (data: { phone: string; otp: string }) =>
    api.post('/auth/verify-otp', data),
  refreshToken: (refreshToken: string) =>
    api.post('/auth/refresh', { refreshToken }),
};

export const profileApi = {
  get: () => api.get('/profile'),
  update: (data: Record<string, unknown>) => api.put('/profile', data),
  getEducation: () => api.get('/profile/education'),
  addEducation: (data: Record<string, unknown>) => api.post('/profile/education', data),
  updateEducation: (id: string, data: Record<string, unknown>) => api.put(`/profile/education/${id}`, data),
  deleteEducation: (id: string) => api.delete(`/profile/education/${id}`),
};

export const documentApi = {
  list: () => api.get('/documents'),
  upload: (formData: FormData) => api.post('/documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getUrl: (id: string) => api.get(`/documents/${id}/url`),
  delete: (id: string) => api.delete(`/documents/${id}`),
};

export const scholarshipApi = {
  list: (params?: Record<string, string>) => api.get('/scholarships', { params }),
  eligible: () => api.get('/scholarships/eligible'),
  get: (id: string) => api.get(`/scholarships/${id}`),
};

export const applicationApi = {
  list: (params?: Record<string, string>) => api.get('/applications', { params }),
  create: (data: Record<string, unknown>) => api.post('/applications', data),
  update: (id: string, data: Record<string, unknown>) => api.put(`/applications/${id}`, data),
  delete: (id: string) => api.delete(`/applications/${id}`),
};

export const formApi = {
  match: (data: { fields: unknown[]; formUrl?: string; formTitle?: string }) =>
    api.post('/forms/match', data),
};
