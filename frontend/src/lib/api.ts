import axios from 'axios';
import type {
  ApiResponse,
  AuthTokens,
  LoginCredentials,
  RegisterData,
  User,
  Load,
  Offer,
  CreateLoadForm,
  CreateOfferForm,
  PaginatedResponse,
} from '@/types';

// Create axios instance
const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If error is 401 and we haven't tried to refresh yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) {
          throw new Error('No refresh token');
        }

        // Try to refresh the token
        const response = await axios.post('/api/v1/auth/refresh', {
          refreshToken,
        });

        const { accessToken } = response.data.data;
        localStorage.setItem('accessToken', accessToken);

        // Retry the original request with new token
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return axios(originalRequest);
      } catch (refreshError) {
        // Refresh failed, clear tokens and redirect to login
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  login: (credentials: LoginCredentials) =>
    api.post<ApiResponse<{ user: User; tokens: AuthTokens }>>('/auth/login', credentials),

  register: (data: RegisterData) =>
    api.post<ApiResponse<{ user: User; tokens: AuthTokens }>>('/auth/register', data),

  getMe: () =>
    api.get<ApiResponse<User>>('/auth/me'),

  refresh: (refreshToken: string) =>
    api.post<ApiResponse<{ accessToken: string }>>('/auth/refresh', { refreshToken }),

  logout: () =>
    api.post('/auth/logout'),
};

// Loads API
export const loadsApi = {
  getAll: (params?: {
    page?: number;
    limit?: number;
    status?: string;
    pickupState?: string;
    deliveryState?: string;
    equipmentType?: string;
  }) =>
    api.get<PaginatedResponse<Load>>('/loads', { params }),

  getMy: () =>
    api.get<ApiResponse<Load[]>>('/loads/my'),

  getById: (id: string) =>
    api.get<ApiResponse<Load>>(`/loads/${id}`),

  create: (data: CreateLoadForm) =>
    api.post<ApiResponse<Load>>('/loads', data),

  update: (id: string, data: Partial<CreateLoadForm>) =>
    api.patch<ApiResponse<Load>>(`/loads/${id}`, data),

  delete: (id: string) =>
    api.delete(`/loads/${id}`),
};

// Offers API
export const offersApi = {
  getMy: () =>
    api.get<ApiResponse<Offer[]>>('/offers/my'),

  getByLoad: (loadId: string) =>
    api.get<ApiResponse<Offer[]>>(`/offers/load/${loadId}`),

  getById: (id: string) =>
    api.get<ApiResponse<Offer>>(`/offers/${id}`),

  create: (data: CreateOfferForm) =>
    api.post<ApiResponse<Offer>>('/offers', data),

  counter: (id: string, newRate: number, message?: string) =>
    api.post<ApiResponse<Offer>>(`/offers/${id}/counter`, { newRate, message }),

  accept: (id: string) =>
    api.post<ApiResponse<Offer>>(`/offers/${id}/accept`),

  reject: (id: string) =>
    api.post<ApiResponse<Offer>>(`/offers/${id}/reject`),

  withdraw: (id: string) =>
    api.post<ApiResponse<Offer>>(`/offers/${id}/withdraw`),
};

export default api;

