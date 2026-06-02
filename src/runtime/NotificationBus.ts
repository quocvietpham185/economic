import { create } from 'zustand';
import { EventBus } from './EventBus';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  variant: 'info' | 'success' | 'warning' | 'danger';
  createdAt: number;
}

interface NotificationStore {
  notifications: AppNotification[];
  push: (notification: Omit<AppNotification, 'id' | 'createdAt'>) => string;
  dismiss: (id: string) => void;
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [],
  push: (notification) => {
    const id = `toast_${Date.now()}_${Math.random().toString(16).slice(2)}`;
    const created = { ...notification, id, createdAt: Date.now() };
    set((state) => ({ notifications: [created, ...state.notifications].slice(0, 5) }));
    window.setTimeout(() => get().dismiss(id), notification.variant === 'danger' ? 6500 : 4200);
    return id;
  },
  dismiss: (id) =>
    set((state) => ({ notifications: state.notifications.filter((notification) => notification.id !== id) })),
}));

let bootstrapped = false;

export function bootstrapNotificationBus() {
  if (bootstrapped) return;
  bootstrapped = true;

  EventBus.on<Partial<AppNotification>>('notification.push', (event) => {
    useNotificationStore.getState().push({
      title: event.payload.title || 'Thông báo',
      message: event.payload.message || '',
      variant: event.payload.variant || 'info',
    });
  });

  EventBus.on('trade.executed', (event) => {
    const payload = event.payload as { side?: string; symbol?: string; qty?: number; value?: number };
    useNotificationStore.getState().push({
      title: payload.side === 'SELL' ? 'Đã bán cổ phiếu' : 'Đã mua cổ phiếu',
      message: `${payload.qty || 0} ${payload.symbol || ''} · ${(payload.value || 0).toLocaleString('vi-VN')} VND`,
      variant: 'success',
    });
  });

  EventBus.on('trade.rejected', (event) => {
    const payload = event.payload as { message?: string };
    useNotificationStore.getState().push({
      title: 'Lệnh bị từ chối',
      message: payload.message || 'Không thể khớp lệnh.',
      variant: 'danger',
    });
  });

  EventBus.on('mentor.teaching_moment', (event) => {
    const payload = event.payload as { title?: string; message?: string };
    useNotificationStore.getState().push({
      title: payload.title || 'Teaching moment',
      message: payload.message || 'Mentor có một bài học mới cho quyết định này.',
      variant: 'warning',
    });
  });
}
