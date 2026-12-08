import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

// src/lib/env.ts validates these at import time; vitest does not load .env.
vi.hoisted(() => {
  process.env.NEXT_PUBLIC_API_URL = 'http://localhost:5000/api/v1';
  process.env.NEXT_PUBLIC_WS_URL = 'http://localhost:5000';
});

import { PermissionSelector } from '../src/components/organization/PermissionSelector';

const permissions = [
  { _id: 'p1', key: 'booking.read', name: 'View Bookings', resource: 'booking', action: 'read' },
  { _id: 'p2', key: 'booking.manage', name: 'Manage Bookings', resource: 'booking', action: 'manage' },
  { _id: 'p3', key: 'finance.read', name: 'View Finance', resource: 'finance', action: 'read' },
];

describe('PermissionSelector', () => {
  it('lists the resources of the permissions it is given', () => {
    render(
      <PermissionSelector
        permissions={permissions}
        loading={false}
        selectedPermissions={[]}
        onChange={() => {}}
      />
    );

    expect(screen.getByText('booking')).toBeTruthy();
    expect(screen.getByText('finance')).toBeTruthy();
  });

  it('Select All selects every permission id', () => {
    const onChange = vi.fn();

    render(
      <PermissionSelector
        permissions={permissions}
        loading={false}
        selectedPermissions={[]}
        onChange={onChange}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /select all/i }));

    expect(onChange).toHaveBeenCalledWith(['p1', 'p2', 'p3']);
  });

  it('shows the empty state when there are no permissions', () => {
    render(
      <PermissionSelector permissions={[]} loading={false} selectedPermissions={[]} onChange={() => {}} />
    );

    expect(screen.getByText(/No permissions found/)).toBeTruthy();
  });
});
