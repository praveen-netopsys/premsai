import { create } from 'zustand';
import type { User } from '@/types';

interface AuthState {
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  updateUser: (user: User) => void;
  logout: () => void;
  isAdminUser: () => boolean;
}

const storedUser = localStorage.getItem('seaesta_user');
const storedToken = localStorage.getItem('seaesta_token');

export const useAuthStore = create<AuthState>((set, get) => ({
  user: storedUser ? JSON.parse(storedUser) : null,
  token: storedToken || null,

  setAuth: (user, token) => {
    localStorage.setItem('seaesta_user', JSON.stringify(user));
    localStorage.setItem('seaesta_token', token);
    set({ user, token });
  },

  updateUser: (user) => {
    localStorage.setItem('seaesta_user', JSON.stringify(user));
    set({ user });
  },

  logout: () => {
    localStorage.removeItem('seaesta_user');
    localStorage.removeItem('seaesta_token');
    set({ user: null, token: null });
  },

  isAdminUser: () => {
    const role = get().user?.roleCode;
    return Boolean(role && role !== 'CUSTOMER');
  },
}));
