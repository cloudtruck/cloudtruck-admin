import { useState, useEffect } from 'react';
import { logger } from '@/lib/logger';
import { permissionApi } from '@/lib/api';
import type { Permission } from '@/types';

export function usePermissions() {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    permissionApi
      .list()
      .then((response) => {
        if (active && response.data.success && response.data.data) {
          setPermissions(response.data.data);
        }
      })
      .catch((error: unknown) => {
        logger.error('Error fetching permissions:', error);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { permissions, loading };
}
