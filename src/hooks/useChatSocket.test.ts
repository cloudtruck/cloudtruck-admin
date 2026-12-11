import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useChatSocket } from './useChatSocket';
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

describe('useChatSocket', () => {
  let socket: ReturnType<typeof createFakeSocket>;

  beforeEach(() => {
    socket = createFakeSocket();
    ioMock.mockReset();
    ioMock.mockReturnValue(socket);
    useAuthStore.setState({ accessToken: 'token-1', isAuthenticated: true, user: null });
  });

  const options = { conversationId: null, onMessage: vi.fn() };

  it('does not recreate the socket when only the access token changes', () => {
    const { rerender } = renderHook(() => useChatSocket(options));
    expect(ioMock).toHaveBeenCalledTimes(1);

    act(() => {
      useAuthStore.setState({ accessToken: 'token-2' });
    });
    rerender();

    expect(ioMock).toHaveBeenCalledTimes(1);
    expect(socket.disconnect).not.toHaveBeenCalled();
  });

  it('passes auth as a function that yields the latest access token', () => {
    renderHook(() => useChatSocket(options));
    const socketOptions = ioMock.mock.calls[0][1];
    expect(typeof socketOptions.auth).toBe('function');

    const cb = vi.fn();
    socketOptions.auth(cb);
    expect(cb).toHaveBeenLastCalledWith({ token: 'token-1' });

    act(() => {
      useAuthStore.setState({ accessToken: 'token-2' });
    });
    socketOptions.auth(cb);
    expect(cb).toHaveBeenLastCalledWith({ token: 'token-2' });
  });

  it('reconnects a rejected socket when a refreshed token arrives', () => {
    renderHook(() => useChatSocket(options));

    socket.connected = false;
    socket.active = false;

    act(() => {
      useAuthStore.setState({ accessToken: 'token-2' });
    });

    expect(socket.connect).toHaveBeenCalledTimes(1);
  });
});
