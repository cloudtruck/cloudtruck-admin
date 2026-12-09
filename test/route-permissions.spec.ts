import { describe, it, expect } from 'vitest';
import {
  ROUTE_ACL,
  aclForPath,
  isPathAllowed,
  firstAllowedPath,
} from '../src/lib/route-permissions';
import type { Access } from '../src/lib/route-permissions';

function makeAccess(overrides: Partial<Access> = {}): Access {
  return {
    hasPermission: () => false,
    hasAnyPermission: () => false,
    isSuperAdmin: false,
    isInternal: false,
    ...overrides,
  };
}

describe('route-permissions', () => {
  it('resolves the most specific ACL for nested paths (longest prefix wins)', () => {
    expect(aclForPath('/organization/roles')).toEqual({ permission: 'staff.manage' });
    expect(aclForPath('/unlisted/route')).toBeNull();
  });

  it('falls back to the parent ACL for deeper paths without an exact entry', () => {
    expect(aclForPath('/drivers/123')?.permission).toBe('driver.read');
    expect(aclForPath('/organization/employees/xyz')?.permission).toBe('staff.read');
  });

  it('allows unlisted routes', () => {
    expect(aclForPath('/settings')).toBeNull();
    expect(isPathAllowed('/settings', makeAccess())).toBe(true);
    expect(isPathAllowed('/support-tickets', makeAccess())).toBe(true);
  });

  it('treats internalOnly routes as accessible to internal users and super-admins only', () => {
    const noInternal = makeAccess();
    expect(isPathAllowed('/organization/agent-contacts', noInternal)).toBe(false);

    const internal = makeAccess({ isInternal: true });
    expect(isPathAllowed('/organization/agent-contacts', internal)).toBe(true);

    const superAdmin = makeAccess({ isSuperAdmin: true });
    expect(isPathAllowed('/organization/agent-contacts', superAdmin)).toBe(true);
  });

  it('evaluates anyPermission ACLs', () => {
    const access = makeAccess({
      hasAnyPermission: (keys) => keys.includes('organization.read'),
    });
    expect(isPathAllowed('/organization', access)).toBe(true);
    expect(isPathAllowed('/organization/branches', access)).toBe(false);
  });

  it('honours manage-style permissions implying all actions', () => {
    const access = makeAccess({
      hasPermission: (key) => key === 'booking.manage' || key.startsWith('booking.'),
    });
    expect(isPathAllowed('/indents', access)).toBe(true);
    expect(isPathAllowed('/bookings/create', access)).toBe(true);
    expect(isPathAllowed('/customers', access)).toBe(false);
  });

  it('returns the first allowed path, falling back to /settings', () => {
    const noAccess = makeAccess();
    expect(firstAllowedPath(noAccess)).toBe('/settings');

    const superAdminLike = makeAccess({
      hasPermission: () => true,
      hasAnyPermission: () => true,
    });
    expect(firstAllowedPath(superAdminLike)).toBe('/dashboard');
  });

  it('covers the expected route catalogue', () => {
    expect(ROUTE_ACL.length).toBeGreaterThan(0);
    const paths = ROUTE_ACL.map((r) => r.path);
    expect(paths).toContain('/dashboard');
    expect(paths).toContain('/organization');
    expect(paths).toContain('/organization/roles');
  });
});
