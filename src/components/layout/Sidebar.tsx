'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Package,
  Users,
  Truck,
  MapPin,
  DollarSign,
  FileText,
  FileCheck,
  Settings,
  ChevronDown,
  Building2,
  TicketCheck,
  MessageSquare,
  Phone,
} from 'lucide-react';

import { usePermissions } from '@/contexts/PermissionsContext';

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  children?: NavItem[];
  permission?: string; // permission key required (super-admin holds '*')
  permissions?: string[]; // every permission key required (super-admin holds '*')
  internalOnly?: boolean; // only internal / super-admin may see this entry
  superAdminOnly?: boolean; // only super-admin may see this entry
  roles?: string[]; // allowed roles (if set)
}

const navigationItems: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    permission: 'dashboard.view',
  },
  {
    label: 'Indents',
    href: '/bookings',
    icon: Package,
    children: [
      { label: 'All Indents', href: '/bookings', icon: Package, permission: 'booking.read' },
      { label: 'New Indents', href: '/bookings/new-requests', icon: Package, permission: 'booking.read' },
      { label: 'E-way Bills', href: '/eway-bills', icon: FileCheck, permission: 'eway-bill.read' },
      { label: 'LRs', href: '/lrs', icon: FileText, permission: 'booking.read' },
      { label: 'Invoices', href: '/invoices', icon: FileText, permission: 'booking.read' },
    ],
  },
  {
    label: 'Drivers',
    href: '/drivers',
    icon: Users,
    children: [
      { label: 'All Drivers', href: '/drivers', icon: Users, permission: 'driver.read' },
      { label: 'Available Drivers', href: '/drivers?status=available', icon: Users, permission: 'driver.read' },
      { label: 'Approvals', href: '/drivers/approvals', icon: Users, permission: 'driver.read' },
      // wallet.routes.js: payout approval requires payout.approve.
      { label: 'Payment Requests', href: '/drivers/payouts', icon: DollarSign, permission: 'payout.approve' },
    ],
  },
  {
    label: 'Vehicles',
    href: '/vehicles',
    icon: Truck,
    children: [
      { label: 'All Vehicles', href: '/vehicles', icon: Truck, permission: 'vehicle.read' },
      { label: 'Approvals', href: '/vehicles/approvals', icon: Truck, permission: 'vehicle.read' },
    ],
  },
  {
    label: 'Tracking',
    href: '/tracking',
    icon: MapPin,
    children: [
      { label: 'Live Trips', href: '/tracking/live-trips', icon: MapPin, permission: 'tracking.read' },
      { label: 'Map View', href: '/tracking/map', icon: MapPin, permission: 'tracking.read' },
    ],
  },
  {
    label: 'Payments',
    href: '/payments',
    icon: DollarSign,
    permission: 'payment.read',
  },
  {
    label: 'Reports',
    href: '/reports',
    icon: FileText,
    // Mirrors the /reports ROUTE_ACL: stats/trends need booking.read and the
    // status breakdown needs booking.update-status.
    permissions: ['booking.read', 'booking.update-status'],
  },
  {
    label: 'Suppliers',
    href: '/suppliers',
    icon: Building2,
    children: [
      { label: 'All Suppliers', href: '/suppliers', icon: Building2, permission: 'supplier.read' },
      { label: 'Approvals', href: '/suppliers/approvals', icon: FileCheck, permission: 'supplier.read' },
      { label: 'Payouts', href: '/suppliers/payouts', icon: DollarSign, permission: 'supplier.read' },
    ],
  },
  {
    label: 'Organization',
    href: '/organization',
    icon: Building2,
    children: [
      { label: 'Employees', href: '/organization/employees', icon: Users, permission: 'staff.read' },
      { label: 'Roles', href: '/organization/roles', icon: Settings, permission: 'staff.manage' },
      { label: 'Master Data', href: '/organization/master', icon: FileText, permission: 'master-data.read' },
      // account.routes.js: GET / requires staff.manage.
      { label: 'Accounts', href: '/organization/accounts', icon: DollarSign, permission: 'staff.manage' },
      { label: 'Settings', href: '/organization/settings', icon: Settings, permission: 'organization.read' },
      { label: 'Branches', href: '/organization/branches', icon: Building2, permission: 'staff.manage' },
      // agentContact.routes.js: checkRole('internal', 'super-admin').
      { label: 'Agent Contacts', href: '/organization/agent-contacts', icon: Phone, internalOnly: true },
      // vehicleRate.routes.js: checkRole('super-admin') for list/upsert.
      { label: 'Vehicle Rates', href: '/organization/vehicle-rates', icon: Truck, superAdminOnly: true },
    ],
  },
];

const bottomNavigationItems: NavItem[] = [
  {
    label: 'Support Tickets',
    href: '/support-tickets',
    icon: TicketCheck,
  },
  {
    label: 'Chat',
    href: '/chat',
    icon: MessageSquare,
  },
  {
    label: 'Settings',
    href: '/settings',
    icon: Settings,
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const { hasPermission, isSuperAdmin, isInternal } = usePermissions();

  const canShow = (item: NavItem): boolean => {
    // internalOnly mirrors the backend checkRole('internal', 'super-admin')
    // guard; everything else is a plain permission check (super-admin holds '*').
    if (item.internalOnly) return isSuperAdmin || isInternal;
    if (item.superAdminOnly) return isSuperAdmin;
    if (item.permissions) return item.permissions.every((p) => hasPermission(p));
    if (item.permission) return hasPermission(item.permission);
    return true;
  };

  const visibleNavigationItems = navigationItems
    .map((item) => ({
      ...item,
      children: item.children?.filter(canShow),
    }))
    .filter((item) => {
      if (!canShow(item)) return false;
      if (item.children && item.children.length === 0 && item.children !== undefined) {
        // hide parent if all children filtered out
        // but parent itself may be a link; keep if it has href
      }
      return true;
    })
    // hide parents with no visible children (for grouped items)
    .filter((item) => {
      if (item.children) {
        return item.children.length > 0;
      }
      return true;
    });

  const toggleExpanded = (label: string) => {
    setExpandedItems((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const isActive = (href: string, exact: boolean = false) => {
    const [path, query] = href.split('?');

    if (exact) {
      if (pathname !== path) return false;
    } else {
      if (path === '/dashboard') {
        if (pathname !== path) return false;
      } else {
        if (!pathname.startsWith(path)) return false;
      }
    }

    // If there's a query in the link, it must match the current search params
    if (query) {
      const params = new URLSearchParams(query);
      for (const [key, value] of params.entries()) {
        if (searchParams.get(key) !== value) return false;
      }
      return true;
    }

    // If the link has no query, but the current URL does, and we want an exact match,
    // then it's not active (because a more specific query-based link should match instead)
    if (exact && !query && searchParams.toString() !== '') {
      return false;
    }

    return true;
  };

  const renderNavItem = (item: NavItem) => {
    const Icon = item.icon;
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.includes(item.label);
    const active = isActive(item.href, !hasChildren);

    return (
      <div key={item.label}>
        {hasChildren ? (
          <button
            onClick={() => toggleExpanded(item.label)}
            className={cn(
              'w-full flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              active
                ? 'bg-zinc-900 text-white **:text-white!'
                : 'text-primary hover:bg-accent hover:text-accent-foreground'
            )}
          >
            <div className="flex items-center gap-3">
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </div>
            <ChevronDown
              className={cn('h-4 w-4 transition-transform', isExpanded && 'rotate-180')}
            />
          </button>
        ) : (
          <Link
            href={item.href}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              active
                ? 'bg-zinc-900 text-white **:text-white!'
                : 'text-primary hover:bg-accent hover:text-accent-foreground'
            )}
          >
            <Icon className="h-4 w-4" />
            <span>{item.label}</span>
          </Link>
        )}

        {/* Children */}
        {hasChildren && isExpanded && (
          <div className="mt-1 ml-6 space-y-1 border-l border-zinc-200 pl-2">
            {item.children?.map((child) => {
              const ChildIcon = child.icon;
              const childActive = isActive(child.href, true);

              return (
                <Link
                  key={child.href}
                  href={child.href}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                    childActive
                      ? 'bg-zinc-900 text-white **:text-white!'
                      : 'text-primary hover:bg-accent hover:text-accent-foreground'
                  )}
                >
                  <ChildIcon className="h-3 w-3" />
                  <span>{child.label}</span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full">
      <nav className="flex-1 space-y-1 p-2">{visibleNavigationItems.map(renderNavItem)}</nav>
      <div className="p-2 border-t">{bottomNavigationItems.map(renderNavItem)}</div>
    </div>
  );
}
