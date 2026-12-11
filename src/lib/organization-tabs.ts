export type OrgTabKey =
  | 'branches'
  | 'employees'
  | 'accounts'
  | 'address'
  | 'lane'
  | 'master'
  | 'roles'
  | 'settings';

export interface OrgTab {
  key: OrgTabKey;
  label: string;
  permission?: string;
}

export const ORG_TABS: Array<{ key: OrgTabKey; label: string; permission?: string }> = [
  { key: 'branches', label: 'Branches', permission: 'staff.manage' },
  { key: 'employees', label: 'Employees', permission: 'staff.read' },
  { key: 'accounts', label: 'Accounts', permission: 'organization.read' },
  { key: 'address', label: 'Address', permission: 'organization.read' },
  { key: 'lane', label: 'Lane', permission: 'master-data.read' },
  // The Master tab is mostly organization settings (GET /organization/settings
  // requires organization.read); master-data-only users use /organization/master.
  { key: 'master', label: 'Master', permission: 'organization.read' },
  { key: 'roles', label: 'Roles', permission: 'staff.manage' },
  { key: 'settings', label: 'Settings', permission: 'organization.read' },
];

export function visibleOrgTabs(hasPermission: (k: string) => boolean): OrgTab[] {
  return ORG_TABS.filter((tab) => !tab.permission || hasPermission(tab.permission));
}
