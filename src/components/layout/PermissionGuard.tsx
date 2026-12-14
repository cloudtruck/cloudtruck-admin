'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { usePermissions } from '@/contexts/PermissionsContext';
import { firstAllowedPath, isPathAllowed, type Access } from '@/lib/route-permissions';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Button } from '@/components/ui/button';

export function PermissionGuard({ children }: { children: React.ReactNode }) {
  const { hasPermission, hasAnyPermission, isSuperAdmin, isInternal, loading, error, retry } =
    usePermissions();
  const pathname = usePathname();
  const router = useRouter();

  const access: Access = { hasPermission, hasAnyPermission, isSuperAdmin, isInternal };
  const allowed = !loading && !error && isPathAllowed(pathname, access);

  useEffect(() => {
    if (loading || error || allowed) return;
    router.replace(firstAllowedPath(access));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, loading, error, allowed, router]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16">
        <LoadingSpinner size="lg" />
        <p className="text-sm text-gray-500">Checking permissions...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16">
        <div className="bg-white rounded border px-6 py-8 max-w-md w-full mx-4 text-center">
          <h2 className="text-base font-semibold text-gray-900">Couldn&apos;t load your permissions</h2>
          <p className="text-sm text-gray-500 mt-2">
            You may not have access to this area. Please retry.
          </p>
          <Button size="sm" className="mt-4" onClick={() => retry()}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  if (!allowed) {
    // Redirecting to the first allowed path; keep the user on a safe screen.
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16">
        <LoadingSpinner size="lg" />
        <p className="text-sm text-gray-500">Checking permissions...</p>
      </div>
    );
  }

  return <>{children}</>;
}
