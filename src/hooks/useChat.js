import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { chatApi } from '../api/chatApi.js';
import { errMsg } from '../api/axiosClient.js';
import { notificationsApi } from '../api/miscApi.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';

export const useConversations = () =>
  useQuery({ queryKey: ['conversations'], queryFn: chatApi.conversations, select: (d) => d.items });

/** Unread badges for the navbar / sidebar / bottom nav. */
export function useUnreadCounts() {
  const msgs = useQuery({ queryKey: ['unread-messages'], queryFn: chatApi.unread, refetchInterval: 60_000 });
  const notes = useQuery({ queryKey: ['notifications', 'summary'], queryFn: () => notificationsApi.list({ page: 1, limit: 1 }), refetchInterval: 60_000 });
  return { messages: msgs.data?.unread || 0, notifications: notes.data?.unreadCount || 0 };
}

/** Opens (or creates) a 1-to-1 thread and navigates to it. */
export function useStartChat() {
  const navigate = useNavigate();
  return useMutation({
    mutationFn: ({ userId }) => chatApi.open(userId),
    onSuccess: (res, vars) => navigate(`/messages?c=${res.conversation._id}`, { state: { draft: vars.draft, offer: vars.offer, conversation: res.conversation } }),
    onError: (e) => toast.error(errMsg(e)),
  });
}

/** Thread state: history + live socket sync, typing indicator, read receipts. */
export function useChat(conversationId) {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [messages, setMessages] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [typing, setTyping] = useState(false);
  const typingTimer = useRef(null);
  const stopTypingTimer = useRef(null);
  const me = user?._id;

  useEffect(() => {
    let alive = true;
    setMessages([]); setHasMore(false); setLoading(true); setTyping(false);
    if (!conversationId) { setLoading(false); return undefined; }
    chatApi.messages(conversationId, { limit: 30 })
      .then((d) => { if (alive) { setMessages(d.items); setHasMore(d.hasMore); } })
      .catch((e) => toast.error(errMsg(e)))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [conversationId]);

  useEffect(() => {
    if (!socket || !conversationId) return undefined;
    const join = () => socket.emit('chat:join', { conversationId }, (res) => { if (res?.ok) socket.emit('chat:read', { conversationId }); });
    if (socket.connected) join();
    socket.on('connect', join);

    const onMessage = (m) => {
      if (m.conversationId !== conversationId) return;
      setMessages((prev) => (prev.some((x) => x._id === m._id) ? prev : [...prev, m]));
      if (m.senderId !== me) { socket.emit('chat:read', { conversationId }); setTyping(false); }
    };
    const onTyping = (p) => {
      if (p.conversationId !== conversationId || p.userId === me) return;
      setTyping(p.isTyping);
      clearTimeout(typingTimer.current);
      if (p.isTyping) typingTimer.current = setTimeout(() => setTyping(false), 4000);
    };
    const onRead = (p) => {
      if (p.conversationId !== conversationId || p.userId === me) return;
      setMessages((prev) => prev.map((m) => (m.readBy?.includes(p.userId) ? m : { ...m, readBy: [...(m.readBy || []), p.userId] })));
    };
    socket.on('chat:message', onMessage);
    socket.on('chat:typing', onTyping);
    socket.on('chat:read', onRead);
    return () => {
      socket.emit('chat:leave', { conversationId });
      socket.off('connect', join);
      socket.off('chat:message', onMessage);
      socket.off('chat:typing', onTyping);
      socket.off('chat:read', onRead);
      clearTimeout(typingTimer.current);
    };
  }, [socket, conversationId, me]);

  const send = useCallback((text, offerCard) => new Promise((resolve) => {
    if (!socket?.connected) { toast.error('Connecting… try again in a moment'); return resolve(false); }
    socket.emit('chat:send', { conversationId, text, offerCard }, (res) => {
      if (!res?.ok) toast.error(res?.error || 'Message failed');
      resolve(Boolean(res?.ok));
    });
    clearTimeout(stopTypingTimer.current);
    socket.emit('chat:typing', { conversationId, isTyping: false });
  }), [socket, conversationId]);

  const notifyTyping = useCallback(() => {
    if (!socket?.connected) return;
    socket.emit('chat:typing', { conversationId, isTyping: true });
    clearTimeout(stopTypingTimer.current);
    stopTypingTimer.current = setTimeout(() => socket.emit('chat:typing', { conversationId, isTyping: false }), 2000);
  }, [socket, conversationId]);

  const loadOlder = useCallback(async () => {
    if (!messages.length) return;
    const d = await chatApi.messages(conversationId, { limit: 30, before: messages[0].createdAt });
    setMessages((prev) => [...d.items, ...prev]);
    setHasMore(d.hasMore);
  }, [conversationId, messages]);

  return { messages, hasMore, loading, typing, send, notifyTyping, loadOlder };
}
