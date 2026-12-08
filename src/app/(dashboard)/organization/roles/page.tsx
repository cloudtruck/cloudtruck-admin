'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/common/PageHeader';
import { RoleTemplatesPanel } from '@/components/organization/RoleTemplatesPanel';
import { usePermissions } from '@/contexts/PermissionsContext';

export default function RoleTemplatesPage() {
  const { hasPermission, loading } = usePermissions();
  const router = useRouter();
  useEffect(() => {
    if (!loading && !hasPermission('staff.manage')) {
      router.replace('/dashboard');
    }
  }, [loading, hasPermission, router]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Role Templates"
        description="Manage role templates and permissions"
      />
      <RoleTemplatesPanel />
    </div>
  );
}
