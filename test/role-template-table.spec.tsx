import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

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

import { RoleTemplateTable } from '../src/components/organization/RoleTemplateTable';
import type { RoleTemplate } from '../src/types';

const templates: RoleTemplate[] = [
  {
    _id: 't1',
    templateName: 'Finance Manager',
    description: 'Finance',
    category: 'finance',
    permissions: [],
    isActive: true,
    employeeCount: 0,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
];

const openRowMenu = () => {
  const trigger = screen.getByRole('button', { name: 'Template actions' });
  fireEvent.pointerDown(trigger, { button: 0, ctrlKey: false, pointerType: 'mouse' });
};

describe('RoleTemplateTable role gating (RBAC Phase 1 follow-up)', () => {
  beforeEach(() => {
    permissionState.isSuperAdmin = false;
  });

  it('hides Edit and Delete from a staff.manage holder who is not super-admin', () => {
    render(<RoleTemplateTable roleTemplates={templates} loading={false} onRefetch={() => {}} />);
    openRowMenu();

    expect(screen.queryByText('Edit')).toBeNull();
    expect(screen.queryByText('Delete')).toBeNull();
    // Read-only detail view stays available to them.
    expect(screen.getByText('View Details')).toBeTruthy();
  });

  it('shows Edit and Delete to a super-admin', () => {
    permissionState.isSuperAdmin = true;
    render(<RoleTemplateTable roleTemplates={templates} loading={false} onRefetch={() => {}} />);
    openRowMenu();

    expect(screen.getByText('Edit')).toBeTruthy();
    expect(screen.getByText('Delete')).toBeTruthy();
  });
});
