import axios from 'axios';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export const api = axios.create({
  baseURL: `${API_BASE}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 20000,
});

export const TOKEN_KEY = 'gp_admin_token';
export const ADMIN_KEY = 'gp_admin_user';

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    // Clear stale admin session on 401 except login attempts and payment guest token errors
    if (status === 401 && !url.includes('/auth/login') && !url.includes('/payment/create')) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(ADMIN_KEY);
      window.dispatchEvent(new Event('gp:auth-expired'));
    }
    return Promise.reject(error);
  }
);

export const getErrorMessage = (error, fallback = 'حدث خطأ غير متوقع، حاول مرة أخرى') => {
  const data = error?.response?.data;
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors.map((e) => e.message).join(' • ');
  }
  return data?.message || data?.error || fallback;
};

// Domain helpers
export const categoryApi = {
  getAll: () => api.get('/Category'),
  getById: (id) => api.get(`/Category/${id}`),
  create: (payload) => api.post('/Category', payload),
  update: (id, payload) => api.put(`/Category/${id}`, payload),
  remove: (id) => api.delete(`/Category/${id}`),
};

export const productApi = {
  getAll: (params) => api.get('/products', { params }),
  getById: (id) => api.get(`/products/${id}`),
  getByCategory: (id, params) => api.get(`/products/category/${id}`, { params }),
  create: (payload) => api.post('/products', payload),
  update: (id, payload) => api.put(`/products/${id}`, payload),
  remove: (id) => api.delete(`/products/${id}`),
};

export const reviewApi = {
  getByProduct: (productId, params) => api.get(`/review/product/${productId}`, { params }),
  getAll: (params) => api.get('/review', { params }),
  create: (payload) => api.post('/review', payload),
  remove: (id) => api.delete(`/review/${id}`),
};

export const orderApi = {
  create: (payload) => api.post('/order', payload),
  getAll: (params) => api.get('/order', { params }),
  getById: (id) => api.get(`/order/${id}`),
  updateStatus: (id, status) => api.patch(`/order/${id}/status`, { status }),
  remove: (id) => api.delete(`/order/${id}`),
};

export const paymentApi = {
  createSession: (orderId, guestAccessToken) =>
    api.post(
      '/payment/create',
      { orderId },
      { headers: { 'x-order-access-token': guestAccessToken } }
    ),
};

export const reservationApi = {
  create: (payload) => api.post('/reservation', payload),
  getAll: (params) => api.get('/reservation', { params }),
  getById: (id) => api.get(`/reservation/${id}`),
  update: (id, payload) => api.put(`/reservation/${id}`, payload),
  updateStatus: (id, status) => api.patch(`/reservation/${id}/status`, { status }),
  remove: (id) => api.delete(`/reservation/${id}`),
};

export const customerApi = {
  getAll: (params) => api.get('/customer', { params }),
  getById: (id) => api.get(`/customer/${id}`),
  searchByPhone: (phone) => api.get(`/customer/search/${encodeURIComponent(phone)}`),
  create: (payload) => api.post('/customer', payload),
  update: (id, payload) => api.put(`/customer/${id}`, payload),
  remove: (id) => api.delete(`/customer/${id}`),
};

export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials),
};

export const dashboardApi = {
  getOverview: () => api.get('/dashboard/overview'),
};
