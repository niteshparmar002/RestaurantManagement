import { useState, useEffect, useRef, useCallback } from 'react';
import { getNotifications, getUnreadCount, markNotificationRead, markAllNotificationsRead } from '../services/api';
import { FiBell, FiCheck, FiDollarSign, FiAlertCircle, FiCheckCircle } from 'react-icons/fi';

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const ref = useRef();
  const intervalRef = useRef(null);

  const fetchCount = useCallback(() => {
    getUnreadCount().then((res) => setUnread(res.data.unread_count)).catch(() => {});
  }, []);

  useEffect(() => {
    fetchCount();
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(fetchCount, 30000);
    return () => clearInterval(intervalRef.current);
  }, [fetchCount]);

  useEffect(() => {
    const handleClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleOpen = () => {
    setOpen(!open);
    if (!open) {
      getNotifications()
        .then((res) => setNotifications((res.data.results || res.data || []).slice(0, 15)))
        .catch(() => {});
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await markNotificationRead(id);
      setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, is_read: true } : n));
      setUnread((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Failed to mark notification read', err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnread(0);
    } catch (err) {
      console.error('Failed to mark all read', err);
    }
  };

  const iconForType = (type) => {
    if (type === 'order_ready') return <FiCheckCircle className="w-3.5 h-3.5 text-emerald-600" />;
    if (type === 'bill_request') return <FiDollarSign className="w-3.5 h-3.5 text-amber-600" />;
    if (type === 'help_request') return <FiAlertCircle className="w-3.5 h-3.5 text-red-600" />;
    return <FiBell className="w-3.5 h-3.5 text-gray-500" />;
  };

  return (
    <div className="relative" ref={ref}>
      <button onClick={handleOpen} className="relative p-2 rounded-xl hover:bg-gray-100 transition-colors group">
        <FiBell className="w-5 h-5 text-gray-600 group-hover:text-primary transition-colors" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 bg-gradient-to-r from-secondary to-secondary-light text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-sm animate-pulse-glow">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 animate-fade-in overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex justify-between items-center">
            <h3 className="font-semibold text-dark text-sm">Notifications</h3>
            {unread > 0 && (
              <button onClick={handleMarkAllRead} className="text-xs text-primary font-medium hover:text-primary-dark transition-colors">
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-8 text-center">
                <FiBell className="w-8 h-8 text-gray-200 mx-auto mb-2" />
                <p className="text-xs text-gray-400">No notifications</p>
              </div>
            ) : (
              notifications.map((n) => (
                <div key={n.id}
                  onClick={() => !n.is_read && handleMarkRead(n.id)}
                  className={`px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer ${
                    !n.is_read ? 'bg-emerald-50/50' : ''
                  }`}>
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5">{iconForType(n.notification_type)}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-dark truncate">{n.title}</p>
                      <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-2">{n.message}</p>
                      <p className="text-[10px] text-gray-300 mt-1">{new Date(n.created_at).toLocaleString()}</p>
                    </div>
                    {!n.is_read && <span className="w-2 h-2 bg-primary rounded-full flex-shrink-0 mt-1" />}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
