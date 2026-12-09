'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useAuthStore } from '@/store/authStore';
import { staffApi } from '@/lib/api';
import { logger } from '@/lib/logger';

interface PermissionsContextValue {
  permissions: string[];
  loading: boolean;
  error: boolean;
  retry: () => void;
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

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!user?._id) {
        setPermissions([]);
        setLoading(false);
        return;
      }
      // Only super-admin is granted all permissions implicitly.
      // Internal must load its real staff permissions (backend does not bypass).
      if (user.role === 'super-admin') {
        setPermissions(['*']);
        setLoading(false);
        return;
      }
      try {
        const res = await staffApi.getById(user._id);
        if (!cancelled) {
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
          } else {
            setPermissions([]);
          }
        }
      } catch (err) {
        logger.error('Failed to load staff permissions', err);
        if (!cancelled) {
          setPermissions([]);
          setError(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    setLoading(true);
    setError(false);
    load();
    return () => {
      cancelled = true;
    };
  }, [user?._id, user?.role, retryCount]);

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

  return (
    <PermissionsContext.Provider
      value={{
        permissions,
        loading,
        error,
        retry,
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
