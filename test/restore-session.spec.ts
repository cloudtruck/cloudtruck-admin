import { describe, it, expect, vi } from 'vitest';

vi.hoisted(() => {
  const map = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key: string) => map.get(key) ?? null,
    key: (index: number) => Array.from(map.keys())[index] ?? null,
    removeItem: (key: string) => map.delete(key),
    setItem: (key: string, value: string) => map.set(key, value),
  } as Storage);
});

const refresh = vi.hoisted(() => ({ resolve: (() => {}) as () => void }));

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('../src/lib/api', () => ({ authApi: { logout: vi.fn() } }));
vi.mock('../src/lib/axios', () => ({
  refreshAccessToken: vi.fn(
    () =>
      new Promise<string>((resolve) => {
        refresh.resolve = () => resolve('new-token');
      })
  ),
}));

import { restoreSession } from '../src/hooks/useAuth';
import { useAuthStore } from '../src/store/authStore';
import type { User } from '../src/types';

const user = { _id: 'u1', email: 's@x.com', role: 'staff', name: 'S' } as User;

describe('restoreSession', () => {
  it('a concurrent caller waits for the in-flight restore instead of resolving early', async () => {
    useAuthStore.setState({ _hasHydrated: true, isAuthenticated: false, accessToken: null, user });

    const first = restoreSession();
    // React StrictMode runs the effect twice: the second call must not resolve
    // while the refresh is still pending, or the caller redirects to /login.
    let secondSettled = false;
    const second = restoreSession().then(() => {
      secondSettled = true;
    });

    await Promise.resolve();
    await Promise.resolve();
    expect(secondSettled).toBe(false);

    useAuthStore.getState().setAuth(user, 'new-token');
    refresh.resolve();
    await Promise.all([first, second]);

    expect(secondSettled).toBe(true);
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
  });
});
