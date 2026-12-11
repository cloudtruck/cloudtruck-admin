'use client';

import { useEffect, useRef, useCallback } from 'react';
import { logger } from '@/lib/logger';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/store/authStore';
import { WS_BASE_URL } from '@/lib/constants';

export function useWebSocket(namespace: string = '', onConnect?: (socket: Socket) => void) {
  const socketRef = useRef<Socket | null>(null);
  const accessToken = useAuthStore((s) => s.accessToken);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const hasToken = !!accessToken;

  // The socket is created once per (namespace, isAuthenticated). Token refreshes
  // do not rebuild it: auth is a function, so socket.io reads the latest token on
  // every (re)connect. The latest connect handler is used without re-creating listeners.
  const onConnectRef = useRef(onConnect);
  useEffect(() => {
    onConnectRef.current = onConnect;
  }, [onConnect]);

  useEffect(() => {
    if (!isAuthenticated || !hasToken) return;

    const url = `${WS_BASE_URL}${namespace}`;

    const socket = io(url, {
      auth: (cb) => cb({ token: useAuthStore.getState().accessToken }),
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      logger.debug(`WebSocket connected to ${namespace || '/'}`);
      onConnectRef.current?.(socket);
    });

    socket.on('disconnect', () => {
      logger.debug(`WebSocket disconnected from ${namespace || '/'}`);
    });

    socket.on('connect_error', (error) => {
      // A server middleware rejection (e.g. expired token) sets socket.active to
      // false and socket.io stops retrying. Wait for a refreshed token; the
      // reconnect effect below handles that.
      if (!socket.active) return;
      logger.debug(`WebSocket connect error on ${namespace || '/'}, retrying`, error);
    });

    socket.on('error', (error) => {
      logger.error('WebSocket error:', error);
    });

    return () => {
      socket.disconnect();
      if (socketRef.current === socket) socketRef.current = null;
    };
  }, [namespace, isAuthenticated, hasToken]);

  // A socket rejected by the server stays down until something reconnects it.
  // When a refreshed token arrives, reconnect it; the auth function sends the new token.
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket || !accessToken) return;
    if (!socket.connected && !socket.active) socket.connect();
  }, [accessToken]);

  const emit = useCallback((event: string, data: unknown) => {
    socketRef.current?.emit(event, data);
  }, []);

  const on = useCallback((event: string, callback: (data: unknown) => void) => {
    const socket = socketRef.current;
    socket?.on(event, callback);
    return () => {
      socket?.off(event, callback);
    };
  }, []);

  const off = useCallback((event: string, callback?: (data: unknown) => void) => {
    if (callback) {
      socketRef.current?.off(event, callback);
    } else {
      socketRef.current?.off(event);
    }
  }, []);

  const getSocket = useCallback(() => socketRef.current, []);
  const isConnected = useCallback(() => socketRef.current?.connected || false, []);

  return { emit, on, off, getSocket, isConnected };
}

interface ServerLocationUpdate {
  bookingId?: string;
  booking?: string;
  latitude?: number;
  longitude?: number;
  location?: {
    latitude?: number;
    longitude?: number;
    accuracy?: number;
    coordinates?: [number, number];
  };
  accuracy?: number;
  speed?: number;
  heading?: number;
  battery?: number;
  timestamp?: string;
  createdAt?: string;
  driver?: unknown;
  _id?: string;
}

/**
 * Normalise the tracking server's `location:updated` payload
 * ({ bookingId, location: { latitude, longitude, accuracy }, ... }) into the
 * TrackingLocation shape the admin components consume
 * ({ booking, location: { type: 'Point', coordinates: [lng, lat] }, ... }).
 * Already-normalised payloads pass through unchanged.
 */
function normalizeLocationUpdate(data: unknown): unknown {
  if (!data || typeof data !== 'object') return data;
  const update = data as ServerLocationUpdate;
  if (update.booking && update.location?.coordinates) return data;

  const latitude = update.location?.latitude ?? update.latitude;
  const longitude = update.location?.longitude ?? update.longitude;
  if (latitude === undefined || longitude === undefined) return data;

  const timestamp = update.timestamp || update.createdAt || new Date().toISOString();
  return {
    _id: update._id || '',
    booking: update.bookingId || update.booking || '',
    driver: update.driver || '',
    location: { type: 'Point', coordinates: [longitude, latitude] },
    accuracy: update.location?.accuracy ?? update.accuracy,
    speed: update.speed,
    heading: update.heading,
    timestamp,
    createdAt: timestamp,
  };
}

export function useTrackingWebSocket() {
  const user = useAuthStore((s) => s.user);

  // Booking rooms the caller asked to watch. Server-side room membership does
  // not survive a reconnect, so the subscriptions are replayed on every connect.
  const subscribedBookingIdsRef = useRef<Set<string>>(new Set());

  const joinBooking = useCallback(
    (socket: Socket, bookingId: string) => {
      socket.emit('watcher:join', {
        bookingId,
        userId: user?._id,
        role: user?.role,
      });
    },
    [user?._id, user?.role]
  );

  const handleConnect = useCallback(
    (socket: Socket) => {
      subscribedBookingIdsRef.current.forEach((bookingId) => joinBooking(socket, bookingId));
    },
    [joinBooking]
  );

  const { on, emit, getSocket } = useWebSocket('/tracking', handleConnect);

  const subscribeToBooking = useCallback(
    (bookingId: string) => {
      if (!bookingId) return;
      subscribedBookingIdsRef.current.add(bookingId);
      const socket = getSocket();
      // Before first connect the join is replayed by handleConnect.
      if (socket?.connected) joinBooking(socket, bookingId);
    },
    [getSocket, joinBooking]
  );

  const unsubscribeFromBooking = useCallback(
    (bookingId: string) => {
      subscribedBookingIdsRef.current.delete(bookingId);
      emit('watcher:leave', { bookingId, userId: user?._id, role: user?.role });
    },
    [emit, user?._id, user?.role]
  );

  const onLocationUpdate = useCallback(
    (callback: (data: unknown) => void) => {
      const handler = (data: unknown) => callback(normalizeLocationUpdate(data));
      const offUpdated = on('location:updated', handler);
      const offLegacy = on('location-update', handler);
      return () => {
        offUpdated?.();
        offLegacy?.();
      };
    },
    [on]
  );

  const onStatusUpdate = useCallback(
    (callback: (data: unknown) => void) => {
      return on('driver:status', callback);
    },
    [on]
  );

  return {
    subscribeToBooking,
    unsubscribeFromBooking,
    onLocationUpdate,
    onStatusUpdate,
  };
}
