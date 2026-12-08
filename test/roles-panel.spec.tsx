import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

// src/lib/env.ts validates these at import time; vitest does not load .env.
vi.hoisted(() => {
  process.env.NEXT_PUBLIC_API_URL = 'http://localhost:5000/api/v1';
  process.env.NEXT_PUBLIC_WS_URL = 'http://localhost:5000';
});

const permissionState = { isSuperAdmin: false };

vi.mock('@/contexts/PermissionsContext', () => ({
  usePermissions: () => ({
    permissions: ['staff.manage'],
    loading: false,
    hasPermission: () => true,
    hasAnyPermission: () => true,
    isSuperAdmin: permissionState.isSuperAdmin,
    isInternal: false,
  }),
}));

vi.mock('@/hooks/useRoleTemplates', () => ({
  useRoleTemplates: () => ({
    templates: [],
    loading: false,
    refetch: vi.fn(),
  }),
}));

import { RoleTemplatesPanel } from '../src/components/organization/RoleTemplatesPanel';

describe('RoleTemplatesPanel', () => {
  beforeEach(() => {
    permissionState.isSuperAdmin = false;
  });

  it('shows Refresh to every viewer', () => {
    render(<RoleTemplatesPanel />);
    expect(screen.getByRole('button', { name: /refresh/i })).toBeTruthy();
  });

  it('hides Add Role Template from non-super-admins', () => {
    render(<RoleTemplatesPanel />);
    expect(screen.queryByRole('button', { name: /add role template/i })).toBeNull();
  });

  it('shows Add Role Template to super-admins', () => {
    permissionState.isSuperAdmin = true;
    render(<RoleTemplatesPanel />);
    expect(screen.getByRole('button', { name: /add role template/i })).toBeTruthy();
  });
});
