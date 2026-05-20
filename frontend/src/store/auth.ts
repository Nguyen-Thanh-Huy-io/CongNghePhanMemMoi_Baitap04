import { create } from 'zustand';
import { authAPI } from '../utils/api';

interface User {
  id: number;
  email: string;
  username: string;
  fullName: string;
  avatar?: string;
  role: string;
}

interface AuthStore {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  setUser: (user: User | null) => void;
  loadFromStorage: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  token: null,
  isLoading: false,
  error: null,

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authAPI.login({ email, password });
      const { user, token } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      set({ user, token, isLoading: false });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Login failed';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  register: async (data: any) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authAPI.register(data);
      const { user, token } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      set({ user, token, isLoading: false });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Registration failed';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({ user: null, token: null });
  },

  setUser: (user: User | null) => {
    set({ user });
  },

  loadFromStorage: () => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (token && user) {
      set({ token, user: JSON.parse(user) });
    }
  },
}));

// Product store
interface ProductStore {
  products: any[];
  currentProduct: any | null;
  total: number;
  currentPage: number;
  
  setProducts: (products: any[]) => void;
  setCurrentProduct: (product: any) => void;
  setTotal: (total: number) => void;
  setCurrentPage: (page: number) => void;
}

export const useProductStore = create<ProductStore>((set) => ({
  products: [],
  currentProduct: null,
  total: 0,
  currentPage: 1,

  setProducts: (products: any[]) => set({ products }),
  setCurrentProduct: (product: any) => set({ currentProduct: product }),
  setTotal: (total: number) => set({ total }),
  setCurrentPage: (page: number) => set({ currentPage: page }),
}));
