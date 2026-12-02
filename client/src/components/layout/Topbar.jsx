import { useCallback, useEffect, useState } from 'react';
import { Bell, CalendarDays, CircleHelp, Menu, Search } from 'lucide-react';
import { formatLongDate } from '../../utils/dates';
import Drawer from '../ui/Drawer';
import NotificationInbox from '../../features/notifications/NotificationInbox';
import { fetchNotifications, getReadNotificationIds } from '../../services/notificationService';

export default function Topbar({ schoolDay, onMenu, user }) {
  const [inboxOpen, setInboxOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadUnreadCount = useCallback(async (signal) => {
    try {
      const list = await fetchNotifications({ signal });
      if (signal?.aborted) return null;
      const readSet = getReadNotificationIds();
      return list.filter((n) => !readSet.has(String(n.notificationId))).length;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    Promise.resolve().then(async () => {
      const count = await loadUnreadCount(controller.signal);
      if (active && typeof count === 'number') {
        setUnreadCount(count);
      }
    });

    return () => {
      active = false;
      controller.abort();
    };
  }, [loadUnreadCount]);

  return (
    <>
      <header className="no-print sticky top-0 z-20 flex items-center gap-3 border-b border-slate-100 bg-white/90 px-4 py-3 backdrop-blur lg:px-8">
        <button
          type="button"
          onClick={onMenu}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <label className="relative hidden max-w-md flex-1 md:block">
          <span className="sr-only">Global search</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            placeholder="Search teacher, subject code (e.g. SIN-10A), or room…"
            className="w-full rounded-lg bg-slate-50 py-2 pl-9 pr-3 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-100"
          />
        </label>
        <div className="ml-auto flex items-center gap-3">
          <span className="hidden items-center gap-2 rounded-lg bg-primary-50 px-3 py-1.5 text-sm font-medium text-slate-700 sm:inline-flex">
            <CalendarDays className="h-4 w-4 text-primary-600" aria-hidden="true" />
            {formatLongDate(schoolDay)}
          </span>
          <button
            type="button"
            className="rounded-full p-2 text-slate-600 hover:bg-slate-100"
            aria-label="Help"
          >
            <CircleHelp className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setInboxOpen(true)}
            className="relative rounded-full p-2 text-slate-600 hover:bg-slate-100"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
          <span className="hidden text-sm font-semibold text-slate-800 sm:inline">
            {user.role === 'ADMIN' ? 'Admin' : user.fullName}
          </span>
        </div>
      </header>

      <Drawer
        open={inboxOpen}
        onClose={() => setInboxOpen(false)}
        title="Notification Inbox"
        badge={
          unreadCount > 0 ? (
            <span className="rounded-full bg-primary-50 px-2 py-0.5 text-xs font-semibold text-primary-700">
              {unreadCount} new
            </span>
          ) : null
        }
      >
        <NotificationInbox compact onUnreadChange={setUnreadCount} />
      </Drawer>
    </>
  );
}