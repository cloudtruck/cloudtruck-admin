import { describe, it, expect, beforeEach, vi } from 'vitest';

const storageMap = vi.hoisted(() => {
  const map = new Map<string, string>();
  const mockStorage: Storage = {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key: string) => map.get(key) ?? null,
    key: (index: number) => Array.from(map.keys())[index] ?? null,
    removeItem: (key: string) => {
      map.delete(key);
    },
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
  };
  vi.stubGlobal('localStorage', mockStorage);
  return map;
});

import { useAuthStore } from '../src/store/authStore';
import type { User } from '../src/types';

const sampleUser: User = {
  _id: 'u1',
  email: 'staff@cloudtruck.com',
  role: 'staff',
  name: 'Staff User',
  status: 'active',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

describe('authStore persistence', () => {
  beforeEach(() => {
    storageMap.clear();
    useAuthStore.getState().logout();
  });

  it('persists only user to localStorage and never writes accessToken or auth flags', () => {
    useAuthStore.getState().setAuth(sampleUser, 'secret-jwt-token');

    const raw = storageMap.get('cloudtruck-auth-storage');
    expect(raw).toBeTruthy();

    const parsed = JSON.parse(raw!);
    expect(parsed.state).toEqual({ user: sampleUser });
    expect(parsed.state).not.toHaveProperty('accessToken');
    expect(parsed.state).not.toHaveProperty('isAuthenticated');
    expect(parsed.state).not.toHaveProperty('isRestoring');
  });
});
