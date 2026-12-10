import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

// src/lib/env.ts validates these at import time; vitest does not load .env.
vi.hoisted(() => {
  process.env.NEXT_PUBLIC_API_URL = 'http://localhost:5000/api/v1';
  process.env.NEXT_PUBLIC_WS_URL = 'http://localhost:5000';
});

// The Edit button is super-admin only (matches RoleTemplateTable).
vi.mock('../src/contexts/PermissionsContext', () => ({
  usePermissions: () => ({
    permissions: ['*'],
    loading: false,
    error: false,
    hasPermission: () => true,
    hasAnyPermission: () => true,
    isSuperAdmin: true,
    isInternal: false,
    retry: () => {},
    refreshPermissions: async () => {},
  }),
}));

import { RoleTemplateDetailDrawer } from '../src/components/organization/RoleTemplateDetailDrawer';
import type { RoleTemplate } from '../src/types';

const template = {
  _id: 't1',
  templateName: 'System Administrator',
  description: 'Full system access',
  category: 'admin',
  isActive: true,
  employeeCount: 0,
  permissions: [{ key: 'booking.manage', name: 'Full Booking Management' }],
  createdAt: '2026-05-14T00:00:00.000Z',
  updatedAt: '2026-05-14T00:00:00.000Z',
} as unknown as RoleTemplate;

describe('RoleTemplateDetailDrawer', () => {
  it('keeps the Edit button out of the title heading', () => {
    render(
      <RoleTemplateDetailDrawer template={template} onClose={() => {}} onEdit={() => {}} />
    );
    const heading = screen.getByRole('heading', { name: 'System Administrator' });
    expect(heading.querySelector('button')).toBeNull();
    expect(screen.getByRole('button', { name: /edit/i })).toBeTruthy();
  });

  it('pads the body so content does not touch the sheet edge', () => {
    render(
      <RoleTemplateDetailDrawer template={template} onClose={() => {}} onEdit={() => {}} />
    );
    const overview = screen.getByRole('heading', { name: 'Overview' });
    const body = overview.closest('.px-6');
    expect(body).not.toBeNull();
  });
});
