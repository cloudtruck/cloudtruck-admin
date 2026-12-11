'use client';

import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/store/authStore';

interface Message {
  _id: string;
  conversation: string;
  sender?: { _id: string; name?: string; phone?: string; role?: string };
  text: string;
  createdAt: string;
}

interface UseChatSocketOptions {
  conversationId: string | null;
  onMessage: (msg: Message) => void;
  onTyping?: (data: { userId: string; name: string; typing: boolean }) => void;
  onRead?: (data: { conversationId: string; userId: string }) => void;
}

export function useChatSocket({
  conversationId,
  onMessage,
  onTyping,
  onRead,
}: UseChatSocketOptions) {
  const socketRef = useRef<Socket | null>(null);
  const accessToken = useAuthStore((s) => s.accessToken);
  const hasToken = !!accessToken;

  // Keep the latest callbacks in a ref: the socket listeners are registered
  // once per socket and must never call a stale closure.
  const handlersRef = useRef({ onMessage, onTyping, onRead });
  useEffect(() => {
    handlersRef.current = { onMessage, onTyping, onRead };
  });

  // The socket is created once per login. Auth is a function, so every (re)connect
  // reads the latest token and token refreshes do not rebuild the socket.
  // Server-side room membership does not survive a reconnect, so track the open
  // conversation and rejoin on every (re)connect.
  const conversationIdRef = useRef(conversationId);
  useEffect(() => {
    conversationIdRef.current = conversationId;
  }, [conversationId]);

  useEffect(() => {
    if (!hasToken) return;

    const socket = io(`${process.env.NEXT_PUBLIC_WS_URL}/chat`, {
      auth: (cb) => cb({ token: useAuthStore.getState().accessToken }),
      transports: ['websocket'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      const id = conversationIdRef.current;
      if (id) socket.emit('conversation:join', { conversationId: id });
    });

    socket.on('message:new', (msg: Message) => handlersRef.current.onMessage(msg));
    socket.on('user:typing', (data: { userId: string; name: string; typing: boolean }) =>
      handlersRef.current.onTyping?.(data)
    );
    socket.on('conversation:read', (data: { conversationId: string; userId: string }) =>
      handlersRef.current.onRead?.(data)
    );

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [hasToken]);

  // A socket rejected by the server stays down until something reconnects it.
  // When a refreshed token arrives, reconnect it; the auth function sends the new token.
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket || !accessToken) return;
    if (!socket.connected && !socket.active) socket.connect();
  }, [accessToken]);

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket || !conversationId) return;
    // On first mount the socket is still connecting; the 'connect' handler
    // above joins once the handshake completes. Emit here only for later
    // conversation switches on an already-live socket.
    if (socket.connected) socket.emit('conversation:join', { conversationId });
  }, [conversationId]);

  const sendMessage = useCallback((conversationId: string, text: string) => {
    socketRef.current?.emit('message:send', { conversationId, text });
  }, []);

  const sendTypingStart = useCallback((conversationId: string) => {
    socketRef.current?.emit('typing:start', { conversationId });
  }, []);

  const sendTypingStop = useCallback((conversationId: string) => {
    socketRef.current?.emit('typing:stop', { conversationId });
  }, []);

  const markRead = useCallback((conversationId: string) => {
    socketRef.current?.emit('message:read', { conversationId });
  }, []);

  return { sendMessage, sendTypingStart, sendTypingStop, markRead };
}
