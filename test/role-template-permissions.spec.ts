import { describe, it, expect } from 'vitest';
import { permissionIdsForCategory } from '../src/lib/role-template-permissions';
import type { Permission } from '../src/types';

const permissions = [
  { _id: 'b1', key: 'booking.read', name: 'View Bookings', resource: 'booking', action: 'read' },
  { _id: 'd1', key: 'driver.read', name: 'View Drivers', resource: 'driver', action: 'read' },
  { _id: 'p1', key: 'payment.read', name: 'View Payments', resource: 'payment', action: 'read' },
  { _id: 'c1', key: 'customer.read', name: 'View Customers', resource: 'customer', action: 'read' },
  { _id: 'r1', key: 'reports.read', name: 'View Reports', resource: 'reports', action: 'read' },
  { _id: 'w1', key: 'wallet.read', name: 'View Wallet', resource: 'wallet', action: 'read' },
] as Permission[];

describe('permissionIdsForCategory', () => {
  it('operations selects booking, driver, vehicle, tracking, eway-bill and document permissions', () => {
    expect(permissionIdsForCategory('operations', permissions)).toEqual(['b1', 'd1']);
  });

  it('finance selects payment and account permissions only', () => {
    expect(permissionIdsForCategory('finance', permissions)).toEqual(['p1']);
  });

  it('support selects customer and notification permissions', () => {
    expect(permissionIdsForCategory('support', permissions)).toEqual(['c1']);
  });

  it('management selects reports, dashboard and staff permissions', () => {
    expect(permissionIdsForCategory('management', permissions)).toEqual(['r1']);
  });

  it('admin selects every permission', () => {
    expect(permissionIdsForCategory('admin', permissions)).toEqual(
      permissions.map((p) => p._id)
    );
  });

  it('custom selects nothing', () => {
    expect(permissionIdsForCategory('custom', permissions)).toEqual([]);
  });

  it('returns an empty list when no permissions are loaded', () => {
    expect(permissionIdsForCategory('admin', [])).toEqual([]);
  });
});
