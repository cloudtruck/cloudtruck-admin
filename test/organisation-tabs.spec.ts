import { describe, it, expect } from 'vitest';
import { ORG_TABS, visibleOrgTabs } from '../src/lib/organization-tabs';

describe('visibleOrgTabs', () => {
  it('returns only the staff.read tab for a staff.read-only permission set', () => {
    const visible = visibleOrgTabs((key) => key === 'staff.read');

    expect(visible.map((tab) => tab.key)).toEqual(['employees']);
  });

  it('filters out tabs the user has no permission for (finance-like set)', () => {
    const financeLike = (key: string) =>
      ['organization.read', 'master-data.read', 'payment.read', 'booking.read'].includes(key);

    const visible = visibleOrgTabs(financeLike);

    expect(visible.map((tab) => tab.key)).toEqual(['accounts', 'address', 'lane', 'master', 'settings']);
    expect(visible.map((tab) => tab.label)).toEqual([
      'Accounts',
      'Address',
      'Lane',
      'Master',
      'Settings',
    ]);
  });

  it('hides the Master tab without organization.read (it loads /organization/settings)', () => {
    const visible = visibleOrgTabs((key) => key === 'master-data.read');

    expect(visible.map((tab) => tab.key)).toEqual(['lane']);
  });

  it('exposes every organisation tab in the catalogue', () => {
    expect(ORG_TABS.map((tab) => tab.key)).toEqual([
      'branches',
      'employees',
      'accounts',
      'address',
      'lane',
      'master',
      'roles',
      'settings',
    ]);
  });
});
