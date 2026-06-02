import { X } from 'lucide-react';
import { useNotificationStore } from '../runtime/NotificationBus';

const variantClasses = {
  info: 'border-sky-400/25 bg-sky-500/10 text-sky-100',
  success: 'border-emerald-400/25 bg-emerald-500/10 text-emerald-100',
  warning: 'border-viet-yellow/25 bg-viet-yellow/10 text-yellow-100',
  danger: 'border-red-400/25 bg-red-500/10 text-red-100',
};

export function NotificationCenter() {
  const { notifications, dismiss } = useNotificationStore();

  if (notifications.length === 0) return null;

  return (
    <div className="fixed right-4 top-24 z-[70] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`rounded-lg border p-3 shadow-xl shadow-black/35 backdrop-blur-md ${variantClasses[notification.variant]}`}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h4 className="text-sm font-black text-white">{notification.title}</h4>
              <p className="mt-1 text-xs leading-5 text-zinc-300">{notification.message}</p>
            </div>
            <button
              onClick={() => dismiss(notification.id)}
              className="rounded p-1 text-zinc-400 transition hover:bg-white/10 hover:text-white"
              aria-label="Đóng thông báo"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default NotificationCenter;
