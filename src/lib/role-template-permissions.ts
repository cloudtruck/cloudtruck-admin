import type { Permission, RoleTemplate } from '@/types';

type Category = RoleTemplate['category'];

// Resources each category pre-selects. 'admin' selects everything and 'custom' selects nothing.
const CATEGORY_RESOURCES: Record<Exclude<Category, 'admin' | 'custom'>, string[]> = {
  operations: ['booking', 'driver', 'vehicle', 'tracking', 'eway-bill', 'document', 'supplier'],
  finance: ['payment', 'account'],
  support: ['customer', 'notification'],
  management: ['reports', 'dashboard', 'staff'],
};

export function permissionIdsForCategory(category: Category, permissions: Permission[]): string[] {
  if (category === 'custom') return [];
  if (category === 'admin') return permissions.map((p) => p._id);

  const resources = CATEGORY_RESOURCES[category];
  if (!resources) return [];
  return permissions.filter((p) => resources.includes(p.resource)).map((p) => p._id);
}
