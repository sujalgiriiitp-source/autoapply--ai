// =============================================
// AutoApply AI — Global State Store (Zustand)
// =============================================

'use client';

import { create } from 'zustand';
import type { Language } from './i18n';

interface User {
  id: string;
  phone: string;
  email?: string;
  isVerified: boolean;
  languagePreference: Language;
}

interface AppState {
  // Auth
  user: User | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  logout: () => void;

  // Language
  language: Language;
  setLanguage: (lang: Language) => void;

  // UI
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  // Auth state
  user: null,
  isAuthenticated: false,
  setUser: (user) => set({
    user,
    isAuthenticated: !!user,
    language: user?.languagePreference || 'en',
  }),
  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    }
    set({ user: null, isAuthenticated: false });
  },

  // Language
  language: 'en',
  setLanguage: (language) => set({ language }),

  // UI
  isSidebarOpen: false,
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
}));
