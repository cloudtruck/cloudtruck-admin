export interface RouteAcl {
  permission?: string;
  anyPermission?: string[];
  allPermissions?: string[];
  internalOnly?: boolean;
  superAdminOnly?: boolean;
}

export interface Access {
  hasPermission: (k: string) => boolean;
  hasAnyPermission: (ks: string[]) => boolean;
  isSuperAdmin: boolean;
  isInternal: boolean;
}

// Each entry mirrors the guard on the matching backend route
// (cloudtruck-backend/src/routes/*). An empty acl {} means "authenticated
// user, no permission required" — those pages must be listed explicitly
// because isPathAllowed is deny-by-default for unknown paths.
export const ROUTE_ACL: Array<{ path: string; acl: RouteAcl }> = [
  // Root is always reachable (never a permission concern).
  { path: '/', acl: {} },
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
  // wallet.routes.js: every /wallet/payouts* route requires payout.approve.
  { path: '/drivers/payouts', acl: { permission: 'payout.approve' } },
  { path: '/drivers/approvals', acl: { permission: 'driver.read' } },
  { path: '/drivers', acl: { permission: 'driver.read' } },
  { path: '/vehicles/approvals', acl: { permission: 'vehicle.read' } },
  { path: '/vehicles', acl: { permission: 'vehicle.read' } },
  { path: '/suppliers/approvals', acl: { permission: 'supplier.read' } },
  { path: '/suppliers/payouts', acl: { permission: 'supplier.read' } },
  { path: '/suppliers', acl: { permission: 'supplier.read' } },
  { path: '/organization/branches', acl: { permission: 'staff.manage' } },
  { path: '/organization/employees', acl: { permission: 'staff.read' } },
  // account.routes.js: GET / (account list) requires staff.manage.
  { path: '/organization/accounts', acl: { permission: 'staff.manage' } },
  { path: '/organization/master', acl: { permission: 'master-data.read' } },
  { path: '/organization/settings', acl: { permission: 'organization.read' } },
  { path: '/organization/roles', acl: { permission: 'staff.manage' } },
  // agentContact.routes.js: checkRole('internal', 'super-admin') for the list.
  { path: '/organization/agent-contacts', acl: { internalOnly: true } },
  // vehicleRate.routes.js: list/upsert require checkRole('super-admin').
  { path: '/organization/vehicle-rates', acl: { superAdminOnly: true } },
  { path: '/organization', acl: { anyPermission: ['staff.read', 'organization.read', 'master-data.read'] } },
  // audit.routes.js: main log/stats routes allow staff with audit.read
  // (only /suspicious and /export are internal/super-admin only).
  { path: '/audit-logs', acl: { permission: 'audit.read' } },
  // supportTicket.routes.js: GET / only checks role (staff family), no permission.
  { path: '/support-tickets', acl: {} },
  // chat.routes.js: GET /chats is verifyJWT only — any signed-in user.
  { path: '/chat', acl: {} },
  // notification.routes.js: GET /notifications is verifyJWT only.
  { path: '/notifications', acl: {} },
  // Settings carries no backend permission requirement and is the guaranteed
  // fallback for firstAllowedPath.
  { path: '/settings', acl: {} },
  // booking.routes.js: /stats and /dashboard/trends require booking.read and
  // /dashboard/status requires booking.update-status; export.routes.js requires
  // reports.export (per-action, enforced on the export buttons' endpoints).
  // No single backend route requires reports.read.
  { path: '/reports', acl: { allPermissions: ['booking.read', 'booking.update-status'] } },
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
  // Deny-by-default: an unknown path has no entry in ROUTE_ACL, so it is not
  // allowed. Pages without a permission requirement (/, /settings, /chat, …)
  // are listed explicitly with an empty acl above.
  if (!acl) return false;
  if (acl.internalOnly) return access.isInternal || access.isSuperAdmin;
  if (acl.superAdminOnly) return access.isSuperAdmin;
  if (acl.anyPermission) return access.hasAnyPermission(acl.anyPermission);
  if (acl.allPermissions) return acl.allPermissions.every((k) => access.hasPermission(k));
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
