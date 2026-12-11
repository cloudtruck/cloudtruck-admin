'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from 'react';
import { useAuthStore } from '@/store/authStore';
import { staffApi } from '@/lib/api';
import { logger } from '@/lib/logger';
import type { User } from '@/types';

const REFRESH_THROTTLE_MS = 60_000;

interface PermissionsContextValue {
  permissions: string[];
  loading: boolean;
  error: boolean;
  retry: () => void;
  refreshPermissions: () => Promise<void>;
  hasPermission: (key: string) => boolean;
  hasAnyPermission: (keys: string[]) => boolean;
  isSuperAdmin: boolean;
  isInternal: boolean;
}

const PermissionsContext = createContext<PermissionsContextValue>({
  permissions: [],
  loading: true,
  error: false,
  retry: () => {},
  refreshPermissions: async () => {},
  hasPermission: () => false,
  hasAnyPermission: () => false,
  isSuperAdmin: false,
  isInternal: false,
});

export function PermissionsProvider({ children }: { children: ReactNode }) {
  const user = useAuthStore((s) => s.user);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const mountedRef = useRef(true);
  const lastFetchRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const load = useCallback(async () => {
    if (!user?._id) {
      setPermissions([]);
      setLoading(false);
      return;
    }
    lastFetchRef.current = Date.now();

    // Only super-admin is granted all permissions implicitly.
    // Internal must load its real staff permissions (backend does not bypass).
    if (user.role === 'super-admin') {
      setPermissions(['*']);
      setLoading(false);
      return;
    }
    try {
      const res = await staffApi.getById(user._id);
      if (!mountedRef.current) return;
      if (res.data?.success) {
        const staff = res.data.data;
        const raw = Array.isArray(staff?.permissions) ? staff.permissions : [];
        setPermissions(
          raw
            .map((p: unknown) => {
              const obj = p as { key?: string; resource?: string; action?: string } | null;
              if (typeof p === 'string') return p;
              if (obj?.key) return obj.key;
              if (obj?.resource && obj?.action) return `${obj.resource}.${obj.action}`;
              return null;
            })
            .filter(Boolean) as string[]
        );

        // Keep the persisted profile in sync with the authoritative staff record.
        // The API returns the Staff document with `user` populated, so role/email/
        // phone/status live under `staff.user`; `Staff` in src/types is declared flat.
        // Read both shapes and only write fields that are actually present — writing
        // an undefined role would strip admin privileges from the session.
        const staffUser =
          (staff as unknown as {
            user?: {
              role?: User['role'];
              email?: string;
              phone?: string;
              status?: User['status'];
            };
          })?.user ?? {};
        const nextRole = staffUser.role ?? staff.role;
        const nextEmail = staffUser.email ?? staff.email;
        const nextPhone = staffUser.phone ?? staff.phone;
        const nextStatus = staffUser.status ?? staff.status;

        const current = useAuthStore.getState().user;
        if (current) {
          const updates: Partial<User> = {};
          if (nextRole && nextRole !== current.role) updates.role = nextRole;
          if (staff.name && staff.name !== current.name) updates.name = staff.name;
          if (nextEmail && nextEmail !== current.email) updates.email = nextEmail;
          if (nextPhone && nextPhone !== current.phone) updates.phone = nextPhone;
          if (nextStatus && nextStatus !== current.status) updates.status = nextStatus;
          if (Object.keys(updates).length > 0) {
            useAuthStore.getState().updateUser(updates);
          }
        }
      } else {
        setPermissions([]);
      }
    } catch (err) {
      logger.error('Failed to load staff permissions', err);
      if (mountedRef.current) {
        setPermissions([]);
        setError(true);
      }
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [user?._id, user?.role]);

  useEffect(() => {
    setLoading(true);
    setError(false);
    void load();
  }, [load, retryCount]);

  // Pick up permission/template changes made by another admin without a full
  // page refresh. Throttled to at most one request per minute.
  useEffect(() => {
    const onFocus = () => {
      if (Date.now() - lastFetchRef.current < REFRESH_THROTTLE_MS) return;
      void load();
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [load]);

  const hasPermission = (key: string) => {
    if (permissions.includes('*')) return true;
    if (permissions.includes(key)) return true;
    // Support resource-level wildcards (e.g. 'booking.manage' implies all booking.*)
    const resource = key.split('.')[0];
    if (permissions.includes(`${resource}.manage`)) return true;
    return false;
  };

  const hasAnyPermission = (keys: string[]) => keys.some((k) => hasPermission(k));

  const isSuperAdmin = user?.role === 'super-admin';
  const isInternal = user?.role === 'internal';

  const retry = () => setRetryCount((c) => c + 1);
  const refreshPermissions = useCallback(async () => {
    await load();
  }, [load]);

  return (
    <PermissionsContext.Provider
      value={{
        permissions,
        loading,
        error,
        retry,
        refreshPermissions,
        hasPermission,
        hasAnyPermission,
        isSuperAdmin,
        isInternal,
      }}
    >
      {children}
    </PermissionsContext.Provider>
  );
}

export function usePermissions() {
  return useContext(PermissionsContext);
}
