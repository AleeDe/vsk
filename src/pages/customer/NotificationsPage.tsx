import React, { useEffect, useMemo, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../../components/ui/Button';

type NotificationRow = {
  id: string;
  title: string;
  message: string;
  kind: string;
  is_read: boolean;
  created_at: string;
};

const NotificationsPage: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);

  useEffect(() => {
    const loadNotifications = async () => {
      if (!user) {
        setNotifications([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      const { data, error } = await supabase
        .from('user_notifications')
        .select('id, title, message, kind, is_read, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(60);

      if (error) {
        toast.error(error.message);
        setNotifications([]);
      } else {
        setNotifications((data ?? []) as NotificationRow[]);
      }

      setLoading(false);
    };

    void loadNotifications();
  }, [user]);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.is_read).length,
    [notifications]
  );

  const markAsRead = async (id: string) => {
    if (!user) return;

    const { error } = await supabase
      .from('user_notifications')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) {
      toast.error(error.message);
      return;
    }

    setNotifications((prev) => prev.map((item) => (item.id === id ? { ...item, is_read: true } : item)));
  };

  const markAllAsRead = async () => {
    if (!user || unreadCount === 0) return;

    const { error } = await supabase
      .from('user_notifications')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('user_id', user.id)
      .eq('is_read', false);

    if (error) {
      toast.error(error.message);
      return;
    }

    setNotifications((prev) => prev.map((item) => ({ ...item, is_read: true })));
    toast.success('All notifications marked as read.');
  };

  if (!user) {
    return (
      <div className="pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-card">
          <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
          <p className="mt-2 text-slate-500">Please sign in to view notifications.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-primary-600">Profile</p>
          <h1 className="text-3xl font-bold text-slate-900">Notifications</h1>
          <p className="mt-1 text-sm text-slate-500">Stay updated with your orders, bookings, and account activity.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">{unreadCount} unread</span>
          <Button variant="outline" size="sm" onClick={() => { void markAllAsRead(); }} leftIcon={<CheckCheck size={14} />}>
            Mark all read
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-slate-500 shadow-card">Loading notifications...</div>
      ) : notifications.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-card">
          <Bell className="mx-auto h-8 w-8 text-slate-400" />
          <h2 className="mt-3 text-xl font-semibold text-slate-900">All caught up</h2>
          <p className="mt-1 text-sm text-slate-500">New updates will appear here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((item) => (
            <div
              key={item.id}
              className={`rounded-2xl border p-4 shadow-card transition-colors ${item.is_read ? 'border-slate-200 bg-white' : 'border-primary-200 bg-primary-50/40'}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                  <p className="mt-1 text-sm text-slate-600">{item.message}</p>
                  <p className="mt-2 text-xs text-slate-400">{new Date(item.created_at).toLocaleString()}</p>
                </div>
                {!item.is_read && (
                  <Button size="xs" variant="ghost" onClick={() => { void markAsRead(item.id); }}>
                    Mark read
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
