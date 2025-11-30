import { create } from 'zustand';
import { authApi } from '@/lib/api';
import type { User, LoginCredentials, RegisterData } from '@/types';
import toast from 'react-hot-toast';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Actions
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  fetchUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  login: async (credentials) => {
    try {
      const response = await authApi.login(credentials);
      const { user, tokens } = response.data.data!;

      // Store tokens
      localStorage.setItem('accessToken', tokens.accessToken);
      localStorage.setItem('refreshToken', tokens.refreshToken);

      // Update state
      set({ user, isAuthenticated: true });

      toast.success('Welcome back!');
    } catch (error: any) {
      const message = error.response?.data?.error?.message || 'Login failed';
      toast.error(message);
      throw error;
    }
  },

  register: async (data) => {
    try {
      const response = await authApi.register(data);
      const { user, tokens } = response.data.data!;

      // Store tokens
      localStorage.setItem('accessToken', tokens.accessToken);
      localStorage.setItem('refreshToken', tokens.refreshToken);

      // Update state
      set({ user, isAuthenticated: true });

      toast.success('Account created successfully!');
    } catch (error: any) {
      const message = error.response?.data?.error?.message || 'Registration failed';
      toast.error(message);
      throw error;
    }
  },

  logout: () => {
    // Clear tokens
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');

    // Clear state
    set({ user: null, isAuthenticated: false });

    // Call logout endpoint (fire and forget)
    authApi.logout().catch(() => {});

    toast.success('Logged out successfully');
  },

  fetchUser: async () => {
    const token = localStorage.getItem('accessToken');
    
    if (!token) {
      set({ isLoading: false });
      return;
    }

    try {
      const response = await authApi.getMe();
      const user = response.data.data!;

      set({ user, isAuthenticated: true, isLoading: false });
    } catch (error) {
      // Token invalid or expired
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },
}));

