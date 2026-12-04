import { useEffect, useState, useCallback } from 'react';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { useAuthContext } from '@/hooks/useAuth';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  created_at: string;
}

export default function NotificationBell() {
  const { user } = useAuthContext();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState(false);

  const loadData = useCallback(async () => {
    const { data: notifData, error: notifError } = await supabase
      .from('notifications')
      .select('id, title, message, type, created_at')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(20);

    if (!notifError && notifData) {
      setNotifications(notifData);
    }

    if (user) {
      const { data: readData, error: readError } = await supabase
        .from('notification_reads')
        .select('notification_id')
        .eq('user_id', user.id);

      if (!readError && readData) {
        setReadIds(new Set(readData.map((r) => r.notification_id)));
      }
    } else {
      try {
        const saved = JSON.parse(localStorage.getItem('axtro_read_notifications') || '[]');
        setReadIds(new Set(Array.isArray(saved) ? saved : []));
      } catch {
        setReadIds(new Set());
      }
    }
  }, [user]);

  useEffect(() => {
    loadData();

    const channel = supabase
      .channel('realtime-notifications')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notifications' },
        () => {
          loadData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadData]);

  const unreadCount = notifications.filter((n) => !readIds.has(n.id)).length;

  const markAsRead = async (notificationId: string) => {
    if (readIds.has(notificationId)) return;

    const updated = new Set(readIds);
    updated.add(notificationId);
    setReadIds(updated);

    if (user) {
      await supabase.from('notification_reads').insert({
        user_id: user.id,
        notification_id: notificationId,
      });
    } else {
      localStorage.setItem('axtro_read_notifications', JSON.stringify(Array.from(updated)));
    }
  };

  const markAllAsRead = async () => {
    const unreadItems = notifications.filter((n) => !readIds.has(n.id));
    if (unreadItems.length === 0) return;

    const updated = new Set(readIds);
    unreadItems.forEach((n) => updated.add(n.id));
    setReadIds(updated);

    if (user) {
      await supabase.from('notification_reads').insert(
        unreadItems.map((n) => ({
          user_id: user.id,
          notification_id: n.id,
        }))
      );
    } else {
      localStorage.setItem('axtro_read_notifications', JSON.stringify(Array.from(updated)));
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Notifications"
        className="relative p-2 rounded-xl text-slate-300 hover:text-white bg-slate-900/70 hover:bg-slate-800/80 border border-slate-800 transition-all"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500/85 border border-red-400/50 text-white text-[10px] font-bold flex items-center justify-center shadow-[0_0_10px_rgba(239,68,68,0.45)]">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          <div className="fixed sm:absolute right-3 sm:right-0 left-3 sm:left-auto top-[68px] sm:top-12 sm:w-96 z-50 rounded-2xl bg-slate-950/95 backdrop-blur-xl border border-slate-800 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/80 bg-slate-900/50">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-bold text-white">Notifications</span>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    {unreadCount} unread
                  </span>
                )}
              </div>

              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="flex items-center gap-1 text-xs font-medium text-emerald-400 hover:text-emerald-300 transition"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/60">
              {notifications.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  কোনো নোটিফিকেশন নেই।
                </div>
              ) : (
                notifications.map((item) => {
                  const isRead = readIds.has(item.id);
                  return (
                    <div
                      key={item.id}
                      onClick={() => markAsRead(item.id)}
                      className={`p-3.5 cursor-pointer transition-colors ${
                        isRead
                          ? 'bg-slate-950/50 opacity-70 hover:opacity-90'
                          : 'bg-emerald-500/[0.06] hover:bg-emerald-500/[0.11]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {!isRead && (
                            <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                          )}
                          <h4
                            className={`text-xs font-bold ${
                              isRead ? 'text-slate-400 font-medium' : 'text-white'
                            }`}
                          >
                            {item.title}
                          </h4>
                        </div>

                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded font-medium shrink-0 ${
                            isRead
                              ? 'bg-slate-800/80 text-slate-400'
                              : 'bg-emerald-400/15 text-emerald-300'
                          }`}
                        >
                          {isRead ? (
                            <span className="inline-flex items-center gap-0.5">
                              <Check className="w-3 h-3" /> Read
                            </span>
                          ) : (
                            'Unread'
                          )}
                        </span>
                      </div>

                      <p
                        className={`mt-1 text-xs leading-relaxed ${
                          isRead ? 'text-slate-500' : 'text-slate-300'
                        }`}
                      >
                        {item.message}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}