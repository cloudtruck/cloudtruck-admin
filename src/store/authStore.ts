'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types';

interface AuthState {
  user: User | null;
  // Access token lives in memory only. It is re-established via /auth/refresh-token on app boot.
  accessToken: string | null;
  isAuthenticated: boolean;
  isRestoring: boolean;
  _hasHydrated: boolean;
  setAuth: (user: User, accessToken: string) => void;
  setAccessToken: (accessToken: string | null) => void;
  updateUser: (user: Partial<User>) => void;
  logout: () => void;
  setRestoring: (state: boolean) => void;
  setHasHydrated: (state: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isRestoring: false,
      _hasHydrated: false,

      setAuth: (user, accessToken) =>
        set({ user, accessToken, isAuthenticated: true, isRestoring: false }),

      // Store a refreshed token even when the refresh response carries no user profile.
      setAccessToken: (accessToken) => set({ accessToken }),

      updateUser: (updates) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null,
        })),

      logout: () =>
        set({ user: null, accessToken: null, isAuthenticated: false, isRestoring: false }),

      setRestoring: (isRestoring) => set({ isRestoring }),

      setHasHydrated: (state) => set({ _hasHydrated: state }),
    }),
    {
      name: 'cloudtruck-auth-storage',
      // Persist only the non-sensitive profile for first paint. Never write the token or
      // auth flags to localStorage — the session is rehydrated from the httpOnly cookie.
      partialize: (state) => ({
        ...state,
        accessToken: null,
        isAuthenticated: false,
        isRestoring: false,
        _hasHydrated: false,
      }),
      // Migration: discard any token/flags persisted by older versions of the app.
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<AuthState>;
        return { ...current, user: saved.user ?? null };
      },
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
