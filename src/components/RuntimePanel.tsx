import { Activity, BarChart3, Clock3, History, Trash2 } from 'lucide-react';
import { useAnalyticsStore } from '../runtime/AnalyticsEngine';
import { usePerformanceStore } from '../runtime/PerformanceMonitor';
import { useReplayStore } from '../runtime/ReplayStore';
import { useEffect, useState } from 'react';
import { TimeEngine } from '../runtime/TimeEngine';

export function RuntimePanel() {
  const analytics = useAnalyticsStore();
  const performanceState = usePerformanceStore();
  const { snapshots, selected, selectSnapshot, clearReplay } = useReplayStore();
  const [clock, setClock] = useState(TimeEngine.getSnapshot());

  useEffect(() => {
    const timer = window.setInterval(() => setClock(TimeEngine.getSnapshot()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="mb-6 grid gap-4 lg:grid-cols-3">
      <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
        <h3 className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-wider text-viet-yellow">
          <BarChart3 className="h-4 w-4" />
          Analytics Mentor
        </h3>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <Metric label="Trades" value={analytics.trades} />
          <Metric label="Rejected" value={analytics.rejectedTrades} />
          <Metric label="Lessons" value={analytics.teachingMoments} />
        </div>
        <p className="mt-3 text-xs leading-5 text-zinc-400">{analytics.mentorHint}</p>
      </div>

      <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
        <h3 className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-wider text-viet-yellow">
          <Clock3 className="h-4 w-4" />
          Time & Performance
        </h3>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <Metric label="Game hour" value={`${clock.gameHour}:00`} />
          <Metric label="FPS" value={performanceState.fps} />
          <Metric label="Quality" value={performanceState.quality} />
        </div>
        <p className="mt-3 flex items-center gap-2 text-xs text-zinc-500">
          <Activity className="h-3.5 w-3.5 text-emerald-400" />
          Clock thống nhất đang chạy x{clock.speed}.
        </p>
      </div>

      <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-viet-yellow">
            <History className="h-4 w-4" />
            Replay Snapshots
          </h3>
          <button
            onClick={clearReplay}
            className="rounded border border-white/10 p-1 text-zinc-500 transition hover:border-red-400/40 hover:text-red-300"
            aria-label="Xóa replay"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="max-h-28 space-y-2 overflow-y-auto pr-1">
          {snapshots.length === 0 ? (
            <p className="text-xs text-zinc-500">Chưa có snapshot. Hãy giao dịch hoặc kích hoạt sự kiện.</p>
          ) : (
            snapshots.slice(0, 5).map((snapshot) => (
              <button
                key={snapshot.id}
                onClick={() => selectSnapshot(snapshot.id)}
                className="block w-full rounded border border-white/10 bg-black/20 px-2 py-1.5 text-left text-xs text-zinc-300 transition hover:border-viet-yellow/30"
              >
                <span className="block truncate font-bold">{snapshot.summary}</span>
                <span className="text-[10px] text-zinc-500">{new Date(snapshot.createdAt).toLocaleTimeString('vi-VN')}</span>
              </button>
            ))
          )}
        </div>
        {selected && (
          <p className="mt-2 truncate rounded bg-black/30 px-2 py-1 text-[11px] text-zinc-400">
            Đang xem: {selected.summary}
          </p>
        )}
      </div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-md bg-black/30 p-2">
      <span className="block text-[10px] uppercase text-zinc-500">{label}</span>
      <strong className="font-mono text-sm text-zinc-100">{value}</strong>
    </div>
  );
}

export default RuntimePanel;
