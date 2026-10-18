'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useAuthStore } from '@/store/authStore';
import { staffApi } from '@/lib/api';
import { logger } from '@/lib/logger';

interface PermissionsContextValue {
  permissions: string[];
  loading: boolean;
  hasPermission: (key: string) => boolean;
  hasAnyPermission: (keys: string[]) => boolean;
  isSuperAdmin: boolean;
  isInternal: boolean;
}

const PermissionsContext = createContext<PermissionsContextValue>({
  permissions: [],
  loading: true,
  hasPermission: () => false,
  hasAnyPermission: () => false,
  isSuperAdmin: false,
  isInternal: false,
});

export function PermissionsProvider({ children }: { children: ReactNode }) {
  const user = useAuthStore((s) => s.user);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!user?._id) {
        setPermissions([]);
        setLoading(false);
        return;
      }
      // Super-admin / internal are granted all permissions implicitly
      if (user.role === 'super-admin' || user.role === 'internal') {
        setPermissions(['*']);
        setLoading(false);
        return;
      }
      try {
        const res = await staffApi.getById(user._id);
        if (!cancelled && res.data?.success) {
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
        }
      } catch (err) {
        logger.error('Failed to load staff permissions', err);
        if (!cancelled) setPermissions([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    setLoading(true);
    load();
    return () => {
      cancelled = true;
    };
  }, [user?._id, user?.role]);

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

  return (
    <PermissionsContext.Provider
      value={{ permissions, loading, hasPermission, hasAnyPermission, isSuperAdmin, isInternal }}
    >
      {children}
    </PermissionsContext.Provider>
  );
}

export function usePermissions() {
  return useContext(PermissionsContext);
}