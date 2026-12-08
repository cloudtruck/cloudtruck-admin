import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';

// src/lib/env.ts validates these at import time; vitest does not load .env.
vi.hoisted(() => {
  process.env.NEXT_PUBLIC_API_URL = 'http://localhost:5000/api/v1';
  process.env.NEXT_PUBLIC_WS_URL = 'http://localhost:5000';
});

const listMock = vi.hoisted(() => vi.fn());

vi.mock('../src/lib/api', () => ({
  permissionApi: { list: listMock },
}));

import { PermissionSelector } from '../src/components/organization/PermissionSelector';

const permissions = [
  { _id: 'p1', key: 'booking.read', name: 'View Bookings', resource: 'booking', action: 'read' },
  { _id: 'p2', key: 'booking.manage', name: 'Manage Bookings', resource: 'booking', action: 'manage' },
  { _id: 'p3', key: 'finance.read', name: 'View Finance', resource: 'finance', action: 'read' },
];

describe('PermissionSelector', () => {
  beforeEach(() => {
    listMock.mockReset();
  });

  it('loads permissions through the authenticated API client and lists their resources', async () => {
    listMock.mockResolvedValue({ data: { success: true, message: 'ok', data: permissions } });

    render(<PermissionSelector selectedPermissions={[]} onChange={() => {}} />);

    expect(await screen.findByText('booking')).toBeTruthy();
    expect(screen.getByText('finance')).toBeTruthy();
    expect(listMock).toHaveBeenCalledTimes(1);
  });

  it('Select All selects every permission id', async () => {
    listMock.mockResolvedValue({ data: { success: true, message: 'ok', data: permissions } });
    const onChange = vi.fn();

    render(<PermissionSelector selectedPermissions={[]} onChange={onChange} />);

    await screen.findByText('booking');
    fireEvent.click(screen.getByRole('button', { name: /select all/i }));

    expect(onChange).toHaveBeenCalledWith(['p1', 'p2', 'p3']);
  });

  it('shows the empty state when the request fails', async () => {
    listMock.mockRejectedValue(new Error('401'));

    render(<PermissionSelector selectedPermissions={[]} onChange={() => {}} />);

    await waitFor(() => expect(listMock).toHaveBeenCalled());
    expect(await screen.findByText(/No permissions found/)).toBeTruthy();
  });
});
