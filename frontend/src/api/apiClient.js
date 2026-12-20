import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// API Services
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (data) => api.post('/auth/register', data),
  verify: () => api.get('/auth/verify')
};

export const usersAPI = {
  getAll: (page = 1, limit = 10) => api.get(`/users?page=${page}&limit=${limit}`),
  getProfile: () => api.get('/users/profile'),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`)
};

export const customersAPI = {
  getAll: (page = 1, limit = 10, search = '') => 
    api.get(`/customers?page=${page}&limit=${limit}&search=${search}`),
  getById: (id) => api.get(`/customers/${id}`),
  create: (data) => api.post('/customers', data),
  update: (id, data) => api.put(`/customers/${id}`, data),
  delete: (id) => api.delete(`/customers/${id}`)
};

export const suppliersAPI = {
  getAll: (page = 1, limit = 10, search = '') =>
    api.get(`/suppliers?page=${page}&limit=${limit}&search=${search}`),
  getById: (id) => api.get(`/suppliers/${id}`),
  create: (data) => api.post('/suppliers', data),
  update: (id, data) => api.put(`/suppliers/${id}`, data),
  delete: (id) => api.delete(`/suppliers/${id}`)
};

export const productsAPI = {
  getAll: (page = 1, limit = 20, search = '', categoryId = '') =>
    api.get(`/products?page=${page}&limit=${limit}&search=${search}&categoryId=${categoryId}`),
  getById: (id) => api.get(`/products/${id}`),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  getLowStock: () => api.get('/products/stock/low')
};

export const warehousesAPI = {
  getAll: () => api.get('/warehouses'),
  getById: (id) => api.get(`/warehouses/${id}`),
  create: (data) => api.post('/warehouses', data),
  update: (id, data) => api.put(`/warehouses/${id}`, data),
  getStock: (id) => api.get(`/warehouses/${id}/stock`)
};

export const salesAPI = {
  getAll: (page = 1, limit = 10, status = '', customerId = '') =>
    api.get(`/sales?page=${page}&limit=${limit}&status=${status}&customerId=${customerId}`),
  getById: (id) => api.get(`/sales/${id}`),
  create: (data) => api.post('/sales', data),
  addPayment: (id, data) => api.post(`/sales/${id}/payment`, data)
};

export const purchasesAPI = {
  getAll: (page = 1, limit = 10, status = '', supplierId = '') =>
    api.get(`/purchases?page=${page}&limit=${limit}&status=${status}&supplierId=${supplierId}`),
  getById: (id) => api.get(`/purchases/${id}`),
  create: (data) => api.post('/purchases', data)
};

export const accountingAPI = {
  getDashboard: () => api.get('/accounting/dashboard'),
  getAccounts: () => api.get('/accounting/accounts'),
  createAccount: (data) => api.post('/accounting/accounts', data),
  createJournal: (data) => api.post('/accounting/journal', data),
  getPLReport: () => api.get('/accounting/reports/pl')
};

export const reportsAPI = {
  getSalesReport: (startDate, endDate) =>
    api.get(`/reports/sales?startDate=${startDate}&endDate=${endDate}`),
  getInventoryReport: () => api.get('/reports/inventory'),
  getCustomerStatement: (customerId) => api.get(`/reports/customer/${customerId}`)
};

export const dashboardAPI = {
  getData: () => api.get('/dashboard')
};

export default api;
