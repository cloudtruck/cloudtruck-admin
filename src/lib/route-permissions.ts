export interface RouteAcl {
  permission?: string;
  anyPermission?: string[];
  internalOnly?: boolean;
}

export interface Access {
  hasPermission: (k: string) => boolean;
  hasAnyPermission: (ks: string[]) => boolean;
  isSuperAdmin: boolean;
  isInternal: boolean;
}

export const ROUTE_ACL: Array<{ path: string; acl: RouteAcl }> = [
  { path: '/dashboard', acl: { permission: 'dashboard.view' } },
  { path: '/indents', acl: { permission: 'booking.read' } },
  { path: '/trips', acl: { permission: 'booking.read' } },
  { path: '/bookings/create', acl: { permission: 'booking.create' } },
  { path: '/bookings/new-requests', acl: { permission: 'booking.read' } },
  { path: '/bookings', acl: { permission: 'booking.read' } },
  { path: '/eway-bills', acl: { permission: 'eway-bill.read' } },
  { path: '/lrs', acl: { permission: 'booking.read' } },
  { path: '/invoices', acl: { permission: 'booking.read' } },
  { path: '/customers', acl: { permission: 'customer.read' } },
  { path: '/drivers/payouts', acl: { permission: 'booking.read' } },
  { path: '/drivers/approvals', acl: { permission: 'driver.read' } },
  { path: '/drivers', acl: { permission: 'driver.read' } },
  { path: '/vehicles/approvals', acl: { permission: 'vehicle.read' } },
  { path: '/vehicles', acl: { permission: 'vehicle.read' } },
  { path: '/suppliers/approvals', acl: { permission: 'supplier.read' } },
  { path: '/suppliers/payouts', acl: { permission: 'supplier.read' } },
  { path: '/suppliers', acl: { permission: 'supplier.read' } },
  { path: '/organization/branches', acl: { permission: 'staff.manage' } },
  { path: '/organization/employees', acl: { permission: 'staff.read' } },
  { path: '/organization/accounts', acl: { permission: 'organization.read' } },
  { path: '/organization/master', acl: { permission: 'master-data.read' } },
  { path: '/organization/settings', acl: { permission: 'organization.read' } },
  { path: '/organization/roles', acl: { permission: 'staff.manage' } },
  { path: '/organization/agent-contacts', acl: { internalOnly: true } },
  { path: '/organization', acl: { anyPermission: ['staff.read', 'organization.read', 'master-data.read'] } },
  { path: '/reports', acl: { permission: 'reports.read' } },
  { path: '/payments', acl: { permission: 'payment.read' } },
  { path: '/payment-requests', acl: { permission: 'booking.read' } },
  { path: '/tracking', acl: { permission: 'tracking.read' } },
];

export function aclForPath(pathname: string): RouteAcl | null {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  let bestPath: string | null = null;
  let bestAcl: RouteAcl | null = null;

  for (const { path, acl } of ROUTE_ACL) {
    if (path === normalized) {
      // Exact match wins immediately (more specific than any prefix)
      return acl;
    }
    if (normalized.startsWith(`${path}/`)) {
      if (bestPath === null || path.length > bestPath.length) {
        bestPath = path;
        bestAcl = acl;
      }
    }
  }

  return bestAcl;
}

export function isPathAllowed(pathname: string, access: Access): boolean {
  const acl = aclForPath(pathname);
  if (!acl) return true;
  if (acl.internalOnly) return access.isInternal || access.isSuperAdmin;
  if (acl.anyPermission) return access.hasAnyPermission(acl.anyPermission);
  if (acl.permission) return access.hasPermission(acl.permission);
  return true;
}

export function firstAllowedPath(access: Access): string {
  const candidates = [
    '/dashboard',
    '/indents',
    '/trips',
    '/lrs',
    '/invoices',
    '/customers',
    '/suppliers',
    '/vehicles',
    '/drivers',
    '/reports',
    '/payments',
    '/tracking',
    '/organization',
    '/settings',
  ];
  for (const path of candidates) {
    if (isPathAllowed(path, access)) return path;
  }
  // /settings is ungated, so this is the guaranteed fallback
  return '/settings';
}
