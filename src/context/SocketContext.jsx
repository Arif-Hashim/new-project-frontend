import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from './AuthContext.jsx';
import { getAccessToken, refreshSession } from '../api/axiosClient.js';

const SocketContext = createContext({ socket: null, isOnline: () => false });
export const useSocket = () => useContext(SocketContext);

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || '';
export function SocketProvider({ children }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [socket, setSocket] = useState(null);
  const [online, setOnline] = useState(() => new Set());
  const userId = user?._id;

  useEffect(() => {
    if (!userId || !SOCKET_URL) return undefined;
    const s = io(SOCKET_URL, { auth: (cb) => cb({ token: getAccessToken() }), transports: ['websocket', 'polling'] });

    s.on('users:online', (ids) => setOnline(new Set(ids)));
    s.on('notification:new', (n) => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
      const inChat = window.location.pathname.startsWith('/messages');
      if (!(n.type === 'message' && inChat)) toast(n.message || n.title, { icon: '🔔' });
    });
    s.on('conversation:update', () => {
      qc.invalidateQueries({ queryKey: ['conversations'] });
      qc.invalidateQueries({ queryKey: ['unread-messages'] });
    });
    // Expired access token on (re)connect: refresh it, then reconnect with the new one.
    s.on('connect_error', (err) => {
      if (/token|authentication/i.test(err.message)) refreshSession().then(() => s.connect()).catch(() => {});
    });

    setSocket(s);
    return () => { s.disconnect(); setSocket(null); setOnline(new Set()); };
  }, [userId, qc]);

  const value = useMemo(() => ({ socket, isOnline: (id) => online.has(String(id)) }), [socket, online]);
  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}
