import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';

// src/lib/env.ts validates these at import time; vitest does not load .env.
vi.hoisted(() => {
  process.env.NEXT_PUBLIC_API_URL = 'http://localhost:5000/api/v1';
  process.env.NEXT_PUBLIC_WS_URL = 'http://localhost:5000';
});

const listMock = vi.hoisted(() => vi.fn());

vi.mock('../src/lib/api', () => ({
  permissionApi: { list: listMock },
}));

import { usePermissions } from '../src/hooks/usePermissions';

const permissions = [
  { _id: 'p1', key: 'booking.read', name: 'View Bookings', resource: 'booking', action: 'read' },
];

describe('usePermissions', () => {
  beforeEach(() => {
    listMock.mockReset();
  });

  it('loads permissions and clears loading', async () => {
    listMock.mockResolvedValue({ data: { success: true, message: 'ok', data: permissions } });

    const { result } = renderHook(() => usePermissions());

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.permissions).toEqual(permissions);
  });

  it('returns an empty list and clears loading when the request fails', async () => {
    listMock.mockRejectedValue(new Error('401'));

    const { result } = renderHook(() => usePermissions());

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.permissions).toEqual([]);
  });
});
