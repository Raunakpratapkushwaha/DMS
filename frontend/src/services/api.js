import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Request interceptor: attach bearer token from localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('dms_access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle 401, 403, and network errors gracefully
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      if (error.response.status === 401) {
        // Clear token if expired or unauthorized
        localStorage.removeItem('dms_access_token');
        localStorage.removeItem('dms_user');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
