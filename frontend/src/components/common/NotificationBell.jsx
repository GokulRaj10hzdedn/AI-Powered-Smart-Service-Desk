import { useEffect, useState } from "react";
import {
  getNotifications,
  getUnreadNotificationCount,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "../../api/notificationApi";

const NotificationBell = () => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [error, setError] = useState("");

  const loadCount = async () => {
    try {
      const data = await getUnreadNotificationCount();
      setUnreadCount(data.unread_count || 0);
    } catch {
      setUnreadCount(0);
    }
  };

  const loadNotifications = async () => {
    try {
      setError("");
      const data = await getNotifications();
      setNotifications(data);
      await loadCount();
    } catch (err) {
      setError(err?.response?.data?.detail || "Unable to load notifications");
    }
  };

  const handleOpen = async () => {
    const nextOpen = !open;
    setOpen(nextOpen);

    if (nextOpen) {
      await loadNotifications();
    }
  };

  const handleMarkRead = async (notificationId) => {
    await markNotificationAsRead(notificationId);
    await loadNotifications();
  };

  const handleMarkAllRead = async () => {
    await markAllNotificationsAsRead();
    await loadNotifications();
  };

  useEffect(() => {
    loadCount();
  }, []);

  return (
    <div className="relative">
      <button
        onClick={handleOpen}
        className="relative rounded-full p-2 text-on-surface-variant hover:bg-surface-container-high"
      >
        <span className="material-symbols-outlined">notifications</span>

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-[360px] overflow-hidden rounded-xl border border-outline-variant/30 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-outline-variant/20 p-4">
            <div>
              <h3 className="font-bold text-primary">Notifications</h3>
              <p className="text-xs text-on-surface-variant">
                {unreadCount} unread
              </p>
            </div>

            <button
              onClick={handleMarkAllRead}
              className="rounded-lg bg-surface-container-high px-3 py-2 text-xs font-bold text-primary"
            >
              Mark all read
            </button>
          </div>

          {error && (
            <div className="m-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="max-h-[420px] overflow-y-auto custom-scrollbar">
            {notifications.length === 0 ? (
              <div className="p-5 text-center text-sm text-on-surface-variant">
                No notifications yet.
              </div>
            ) : (
              notifications.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleMarkRead(item.id)}
                  className={`block w-full border-b border-outline-variant/10 p-4 text-left hover:bg-surface-container-low ${
                    item.is_read ? "bg-white" : "bg-primary-fixed/40"
                  }`}
                >
                  <div className="mb-1 flex items-start justify-between gap-3">
                    <p className="font-bold text-on-surface">{item.title}</p>

                    {!item.is_read && (
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />
                    )}
                  </div>

                  <p className="text-sm text-on-surface-variant">
                    {item.message}
                  </p>

                  <p className="mt-2 text-xs text-outline">
                    {new Date(item.created_at).toLocaleString()}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;