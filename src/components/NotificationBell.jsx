import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/api';
import { formatRelativeDate } from '../utils/formatters';

export default function NotificationBell() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);

  const load = useCallback(async () => {
    if (!user?.id || !isSupabaseConfigured) return;
    try {
      const data = await fetchNotifications(user.id);
      setItems(data);
    } catch {
      // Ignore transient load error
    }
  }, [user?.id]);

  useEffect(() => {
    load();
    if (!user?.id || !isSupabaseConfigured || !supabase) return undefined;

    const channel = supabase
      .channel(`notif-${user.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` },
        () => load()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, load]);

  const unreadCount = items.filter((n) => !n.is_read).length;

  const handleMarkRead = async (id) => {
    await markNotificationRead(id);
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
  };

  const handleMarkAll = async () => {
    if (!user?.id) return;
    await markAllNotificationsRead(user.id);
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  return (
    <div className="dropdown-anchor">
      <button
        type="button"
        className="notif-bell-btn"
        onClick={() => setOpen((v) => !v)}
        aria-label="Notifications"
      >
        <Bell size={18} />
        {unreadCount > 0 && <span className="notif-dot">{unreadCount > 9 ? '9+' : unreadCount}</span>}
      </button>

      {open && (
        <div className="dropdown-menu">
          <div className="dropdown-header">
            <span>Notifications</span>
            {unreadCount > 0 && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={handleMarkAll}
                style={{ padding: '0.2rem 0.5rem' }}
              >
                <CheckCheck size={14} /> Mark all read
              </button>
            )}
          </div>
          <div className="dropdown-list">
            {items.length === 0 ? (
              <div className="dropdown-item text-secondary">No notifications yet.</div>
            ) : (
              items.slice(0, 12).map((n) => (
                <div
                  key={n.id}
                  className={`dropdown-item ${!n.is_read ? 'unread' : ''}`}
                  onClick={() => {
                    if (!n.is_read) handleMarkRead(n.id);
                    setOpen(false);
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="flex items-center justify-between gap-sm">
                    <strong style={{ color: 'var(--color-text)' }}>{n.title}</strong>
                    <span className="text-xs text-muted">{formatRelativeDate(n.created_at)}</span>
                  </div>
                  <span className="text-secondary">{n.message}</span>
                  {n.link && (
                    <Link to={n.link} className="text-xs" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
                      View details →
                    </Link>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
