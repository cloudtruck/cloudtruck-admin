'use client';

import { useAuth } from '@/hooks/useAuth';
import { TopNav } from '@/components/layout/TopNav';
import { PermissionGuard } from '@/components/layout/PermissionGuard';
import { PermissionsProvider } from '@/contexts/PermissionsContext';
import { Truck } from 'lucide-react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, isHydrated, isRestoring, isAuthenticated } = useAuth(true);

  // A persisted `user` alone is not a session: the access token is in memory only.
  // useAuth() restores it from the httpOnly cookie (or redirects to /login), so
  // hold the loader until isAuthenticated. Child effects must not fire API calls
  // before the token exists, or they 401 while the refresh is in flight.
  if (!isHydrated || isRestoring || !user || !isAuthenticated) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex items-center gap-2">
          <Truck className="h-6 w-6 animate-pulse" />
          <span>Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <PermissionsProvider>
      <div className="flex flex-col h-screen overflow-hidden">
        <TopNav />
        <main className="relative flex-1 overflow-y-auto overflow-x-hidden bg-gray-50 p-4 md:p-6">
          <PermissionGuard>{children}</PermissionGuard>
        </main>
      </div>
    </PermissionsProvider>
  );
}
