import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useWebSocket } from './useWebSocket';
import { useAuthStore } from '@/store/authStore';

// Zustand persist needs a working Storage; provide an in-memory one (jsdom localStorage is unavailable here).
vi.hoisted(() => {
  const store = new Map<string, string>();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, String(v)),
      removeItem: (k: string) => void store.delete(k),
      clear: () => store.clear(),
    },
  });
});

const { ioMock } = vi.hoisted(() => ({ ioMock: vi.fn() }));

vi.mock('socket.io-client', () => ({ io: ioMock }));
vi.mock('@/lib/constants', () => ({ WS_BASE_URL: 'http://ws.test' }));
vi.mock('@/lib/logger', () => ({
  logger: { debug: vi.fn(), error: vi.fn(), warn: vi.fn(), info: vi.fn() },
}));

function createFakeSocket() {
  return {
    connected: false,
    active: true,
    on: vi.fn(),
    off: vi.fn(),
    emit: vi.fn(),
    connect: vi.fn(),
    disconnect: vi.fn(),
  };
}

describe('useWebSocket', () => {
  let socket: ReturnType<typeof createFakeSocket>;

  beforeEach(() => {
    socket = createFakeSocket();
    ioMock.mockReset();
    ioMock.mockReturnValue(socket);
    useAuthStore.setState({ accessToken: 'token-1', isAuthenticated: true, user: null });
  });

  it('does not recreate the socket when only the access token changes', () => {
    const { rerender } = renderHook(() => useWebSocket('/tracking'));
    expect(ioMock).toHaveBeenCalledTimes(1);

    act(() => {
      useAuthStore.setState({ accessToken: 'token-2' });
    });
    rerender();

    expect(ioMock).toHaveBeenCalledTimes(1);
    expect(socket.disconnect).not.toHaveBeenCalled();
  });

  it('passes auth as a function that yields the latest access token', () => {
    renderHook(() => useWebSocket('/tracking'));
    const options = ioMock.mock.calls[0][1];
    expect(typeof options.auth).toBe('function');

    const cb = vi.fn();
    options.auth(cb);
    expect(cb).toHaveBeenLastCalledWith({ token: 'token-1' });

    act(() => {
      useAuthStore.setState({ accessToken: 'token-2' });
    });
    options.auth(cb);
    expect(cb).toHaveBeenLastCalledWith({ token: 'token-2' });
  });

  it('reconnects a rejected socket when a refreshed token arrives', () => {
    renderHook(() => useWebSocket('/tracking'));

    // Server middleware rejected the handshake: socket.io stops retrying.
    socket.connected = false;
    socket.active = false;

    act(() => {
      useAuthStore.setState({ accessToken: 'token-2' });
    });

    expect(socket.connect).toHaveBeenCalledTimes(1);
  });

  it('does not reconnect a socket that is still active on token change', () => {
    renderHook(() => useWebSocket('/tracking'));

    act(() => {
      useAuthStore.setState({ accessToken: 'token-2' });
    });

    expect(socket.connect).not.toHaveBeenCalled();
  });

  it('does not create a socket without an access token', () => {
    useAuthStore.setState({ accessToken: null });
    renderHook(() => useWebSocket('/tracking'));
    expect(ioMock).not.toHaveBeenCalled();
  });
});
