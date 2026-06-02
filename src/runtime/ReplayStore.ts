import { create } from 'zustand';
import { EventBus, type RuntimeEvent } from './EventBus';

export interface ReplaySnapshot {
  id: string;
  label: string;
  createdAt: number;
  gameTimeMs: number;
  eventType: string;
  summary: string;
  data: unknown;
}

interface ReplayState {
  snapshots: ReplaySnapshot[];
  selected: ReplaySnapshot | null;
  addSnapshot: (snapshot: Omit<ReplaySnapshot, 'id' | 'createdAt' | 'gameTimeMs'>) => void;
  selectSnapshot: (id: string) => void;
  clearReplay: () => void;
}

const STORAGE_KEY = 'vma.replay.snapshots.v1';

function loadSnapshots(): ReplaySnapshot[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveSnapshots(snapshots: ReplaySnapshot[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshots.slice(0, 80)));
}

export const useReplayStore = create<ReplayState>((set, get) => ({
  snapshots: typeof window === 'undefined' ? [] : loadSnapshots(),
  selected: null,
  addSnapshot: (snapshot) => {
    const created: ReplaySnapshot = {
      ...snapshot,
      id: `snapshot_${Date.now()}_${Math.random().toString(16).slice(2)}`,
      createdAt: Date.now(),
      gameTimeMs: EventBus.getGameTime(),
    };
    const snapshots = [created, ...get().snapshots].slice(0, 80);
    saveSnapshots(snapshots);
    set({ snapshots });
    EventBus.emit('replay.snapshot', created, 'ReplayStore');
  },
  selectSnapshot: (id) => {
    set({ selected: get().snapshots.find((snapshot) => snapshot.id === id) || null });
  },
  clearReplay: () => {
    localStorage.removeItem(STORAGE_KEY);
    set({ snapshots: [], selected: null });
  },
}));

let bootstrapped = false;

export function bootstrapReplayStore() {
  if (bootstrapped) return;
  bootstrapped = true;

  const capture = (event: RuntimeEvent) => {
    if (
      ![
        'trade.executed',
        'trade.rejected',
        'world.event.triggered',
        'scene.phase.changed',
        'mentor.teaching_moment',
      ].includes(event.type)
    ) {
      return;
    }

    useReplayStore.getState().addSnapshot({
      label: event.type,
      eventType: event.type,
      summary: summarizeEvent(event),
      data: event.payload,
    });
  };

  EventBus.onAny(capture);
}

function summarizeEvent(event: RuntimeEvent) {
  const payload = event.payload as Record<string, unknown>;
  if (event.type === 'trade.executed') {
    return `${payload.side || 'TRADE'} ${payload.qty || 0} ${payload.symbol || ''}`;
  }
  if (event.type === 'trade.rejected') return String(payload.message || 'Lệnh bị từ chối');
  if (event.type === 'world.event.triggered') return String(payload.description || payload.type || 'Sự kiện vĩ mô');
  if (event.type === 'scene.phase.changed') return `Scene phase: ${payload.phase || 'unknown'}`;
  if (event.type === 'mentor.teaching_moment') return String(payload.title || 'Teaching moment');
  return event.type;
}
