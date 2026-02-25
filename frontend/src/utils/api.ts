import axios from 'axios';
import { useAppStore } from '../store';

const API_BASE_URL = (import.meta as unknown as { env: Record<string, string> }).env?.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add JWT token
api.interceptors.request.use(
  (config) => {
    const token = useAppStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAppStore.getState().logout();
      window.location.href = '/auth';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data: object) => api.put('/auth/profile', data),
};

// Resume API
export const resumeAPI = {
  upload: (formData: FormData, onProgress?: (p: number) => void) =>
    api.post('/resume/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        if (onProgress && e.total) {
          onProgress(Math.round((e.loaded / e.total) * 100));
        }
      },
    }),
  getAll: () => api.get('/resume'),
  getById: (id: string) => api.get(`/resume/${id}`),
  getSuggestions: (id: string) => api.get(`/resume/${id}/suggestions`),
  delete: (id: string) => api.delete(`/resume/${id}`),
};

// Interview API
export const interviewAPI = {
  create: (data: object) => api.post('/interview/create', data),
  getAll: () => api.get('/interview'),
  getById: (id: string) => api.get(`/interview/${id}`),
  getQuestion: (id: string, index: number) => api.get(`/interview/${id}/question/${index}`),
  submitAnswer: (id: string, index: number, data: object) =>
    api.post(`/interview/${id}/answer/${index}`, data),
  complete: (id: string, data?: object) => api.post(`/interview/${id}/complete`, data || {}),
  getReport: (id: string) => api.get(`/interview/${id}/report`),
};

// Dashboard API
export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
  getRecent: () => api.get('/dashboard/recent'),
};

export default api;
