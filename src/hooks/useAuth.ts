'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { authApi } from '@/lib/api';
import { refreshAccessToken } from '@/lib/axios';
import { logger } from '@/lib/logger';
import { useBookingStore } from '@/store/bookingStore';
import { useDriverStore } from '@/store/driverStore';
import { useEmployeeStore } from '@/store/employeeStore';
import { useSupplierStore } from '@/store/supplierStore';
import { useEwayBillStore } from '@/store/ewayBillStore';
import { useDashboardStore } from '@/store/dashboardStore';

// Snapshot the pristine data of each feature store so logout can wipe cached
// (possibly another user's) data without adding a reset action to every store.
const initialFeatureState = {
  booking: useBookingStore.getState(),
  driver: useDriverStore.getState(),
  employee: useEmployeeStore.getState(),
  supplier: useSupplierStore.getState(),
  ewayBill: useEwayBillStore.getState(),
  dashboard: useDashboardStore.getState(),
};

export function resetFeatureStores(): void {
  useBookingStore.setState(initialFeatureState.booking);
  useDriverStore.setState(initialFeatureState.driver);
  useEmployeeStore.setState(initialFeatureState.employee);
  useSupplierStore.setState(initialFeatureState.supplier);
  useEwayBillStore.setState(initialFeatureState.ewayBill);
  useDashboardStore.setState(initialFeatureState.dashboard);
}

/** Revoke the server session before clearing any local state. */
export async function logoutSession(): Promise<void> {
  try {
    await authApi.logout();
  } catch (error) {
    logger.error('Logout request failed:', error);
  } finally {
    useAuthStore.getState().logout();
    resetFeatureStores();
  }
}

/**
 * Re-establish the session from the httpOnly cookie once per page load. Every
 * caller gets the same promise, so a second caller (React StrictMode runs effects
 * twice) waits for the in-flight refresh instead of seeing a logged-out state.
 */
let restorePromise: Promise<void> | null = null;

export function restoreSession(): Promise<void> {
  const state = useAuthStore.getState();
  if (!state._hasHydrated) return Promise.resolve();
  if (restorePromise) return restorePromise;
  // Already authenticated in this SPA session (e.g. straight after login).
  if (state.isAuthenticated && state.accessToken) return Promise.resolve();

  state.setRestoring(true);
  restorePromise = (async () => {
    try {
      // refreshAccessToken stores the token and (when returned) the fresh profile.
      await refreshAccessToken();
    } catch (error) {
      logger.error('Session restore failed:', error);
      useAuthStore.getState().logout();
    } finally {
      useAuthStore.getState().setRestoring(false);
    }
  })();
  return restorePromise;
}

export function useAuth(requireAuth = true) {
  const { user, isAuthenticated, isRestoring, _hasHydrated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!_hasHydrated || isRestoring || !requireAuth || isAuthenticated) return;
    // A persisted profile means a cookie-backed session may still be valid: try
    // one refresh before treating the user as unauthenticated and redirecting.
    void restoreSession().then(() => {
      if (!useAuthStore.getState().isAuthenticated) router.push('/login');
    });
  }, [isAuthenticated, isRestoring, requireAuth, router, _hasHydrated]);

  const handleLogout = async () => {
    await logoutSession();
    router.push('/login');
  };

  return { user, isAuthenticated, isRestoring, logout: handleLogout, isHydrated: _hasHydrated };
}
