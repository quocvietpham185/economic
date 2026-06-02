import { useEffect, useMemo, useState } from 'react';
import { useGameStore } from './store/useGameStore';
import { Dashboard } from './components/Dashboard';
import { MarketSimulator } from './components/MarketSimulator';
import { PhienCho } from './components/PhienCho';
import { KnowledgeMap } from './components/KnowledgeMap';
import { AIMentor } from './components/AIMentor';
import { GameLobby3D } from './components/GameLobby3D';
import { NotificationCenter } from './components/NotificationCenter';
import { RuntimePanel } from './components/RuntimePanel';
import { useSceneController } from './three/useSceneController';
import { bootstrapRuntime } from './runtime/bootstrapRuntime';
import {
  Activity,
  Award,
  BookOpen,
  Briefcase,
  GraduationCap,
  LayoutDashboard,
  LineChart,
  Radio,
  Sparkles,
  TrendingUp,
} from 'lucide-react';

type ActiveTab = 'dashboard' | 'hose' | 'phien_cho' | 'knowledge';

const tabs: Array<{
  id: ActiveTab;
  label: string;
  shortLabel: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Tổng quan', shortLabel: 'Tổng quan', icon: LayoutDashboard },
  { id: 'hose', label: 'Sàn HOSE', shortLabel: 'HOSE', icon: LineChart },
  { id: 'phien_cho', label: 'Phiên Chợ', shortLabel: 'Phiên Chợ', icon: Briefcase },
  { id: 'knowledge', label: 'Tri thức', shortLabel: 'Tri thức', icon: GraduationCap },
];

function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const { state, tickMarketPrices, marketStocks } = useGameStore();
  const scene = useSceneController();

  useEffect(() => {
    bootstrapRuntime();
  }, []);

  useEffect(() => {
    const timer = window.setInterval(tickMarketPrices, 10000);
    return () => window.clearInterval(timer);
  }, [tickMarketPrices]);

  const portfolioValue = useMemo(
    () =>
      state.player.portfolio.reduce(
        (sum, item) => sum + item.quantity * item.currentPrice,
        state.player.cash_vnd,
      ),
    [state.player.cash_vnd, state.player.portfolio],
  );

  const marketPulse = useMemo(() => {
    const green = marketStocks.filter((stock) => stock.price >= stock.history[0]).length;
    return `${green}/${marketStocks.length} mã xanh`;
  }, [marketStocks]);

  const renderContent = () => {
    switch (activeTab) {
      case 'hose':
        return <MarketSimulator />;
      case 'phien_cho':
        return <PhienCho />;
      case 'knowledge':
        return <KnowledgeMap />;
      default:
        return <Dashboard />;
    }
  };

  const openTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    if (tab === 'hose') {
      scene.switchToGame('sanHOSE');
      scene.setTimeOfDay('night');
      scene.spawnCrowd(5, 'trader');
    } else if (tab === 'phien_cho') {
      scene.switchToGame('phienCho');
      scene.setTimeOfDay('morning');
      scene.spawnCrowd(8, 'customer');
    } else if (tab === 'knowledge') {
      scene.switchToGame('arena');
      scene.setTimeOfDay('evening');
      scene.spawnCrowd(3, 'broker');
    } else {
      scene.switchToGame('arena');
      scene.spawnCrowd(3, 'trader');
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#07080b] text-zinc-100">
      <div className="fixed inset-0 z-0 bg-arena-grid" />
      <div className="fixed inset-x-0 top-0 z-0 h-[460px] bg-[radial-gradient(circle_at_50%_0%,rgba(226,26,34,0.20),transparent_55%)]" />

      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#08090d]/86 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
          <button
            onClick={() => openTab('dashboard')}
            className="group flex min-w-0 items-center gap-3 text-left"
            aria-label="Về tổng quan"
          >
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-viet-yellow/25 bg-gradient-to-br from-viet-red to-viet-yellow text-black shadow-[0_0_26px_rgba(226,26,34,0.28)]">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-sm font-black uppercase tracking-[0.22em] text-white">
                  Viet Market Arena
                </h1>
                <span className="rounded border border-viet-yellow/25 bg-viet-yellow/10 px-1.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-viet-yellow">
                  v3.0
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs text-zinc-500">
                Học kinh tế Việt Nam qua mô phỏng thị trường, doanh nghiệp và luật nhân quả.
              </p>
            </div>
          </button>

          <nav className="flex w-full items-center gap-1 overflow-x-auto rounded-lg border border-white/10 bg-black/45 p-1 lg:w-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => openTab(tab.id)}
                  className={`flex min-w-fit items-center gap-2 rounded-md px-3 py-2 text-xs font-bold transition ${
                    isActive
                      ? 'bg-white text-black shadow-[0_0_22px_rgba(255,255,255,0.12)]'
                      : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.shortLabel}</span>
                </button>
              );
            })}
          </nav>

          <div className="grid grid-cols-3 gap-2 text-[11px] lg:w-[360px]">
            <div className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2">
              <span className="block text-zinc-500">VN-Index</span>
              <strong className="font-mono text-zinc-100">{state.macro.vnindex.toLocaleString('vi-VN')}</strong>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2">
              <span className="block text-zinc-500">Danh mục</span>
              <strong className="font-mono text-viet-yellow">{(portfolioValue / 1000000).toFixed(1)}M</strong>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2">
              <span className="block text-zinc-500">Cấp</span>
              <strong className="font-mono text-emerald-400">Bậc {state.player.level}</strong>
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-7xl px-4 py-6">
        <section className="mb-6 grid gap-4 lg:grid-cols-[1fr_1.15fr]">
          <div className="overflow-hidden rounded-lg border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.02] p-5 shadow-2xl shadow-black/25">
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-bold text-emerald-300">
                <Radio className="h-3.5 w-3.5" />
                Live simulation
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-viet-yellow/20 bg-viet-yellow/10 px-3 py-1 text-xs font-bold text-viet-yellow">
                <Activity className="h-3.5 w-3.5" />
                {marketPulse}
              </span>
            </div>
            <div className="max-w-3xl">
              <p className="mb-2 text-xs font-black uppercase tracking-[0.28em] text-viet-yellow">
                World State Engine
              </p>
              <h2 className="text-3xl font-black tracking-tight text-white md:text-5xl">
                Vào game qua mentor 3D.
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-zinc-400">
                GS. Minh là nhân vật hướng dẫn ở lobby. Chọn cổng HOSE, Phiên Chợ hoặc Tri thức để vào từng phân hệ.
                Nhân vật có idle animation, ánh sáng, portal và hạt chuyển động để tạo cảm giác game 3D ngay từ màn đầu.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-2">
              <div className="rounded-md bg-white/[0.04] p-3">
                <Award className="mb-2 h-4 w-4 text-viet-yellow" />
                <span className="block text-[10px] uppercase text-zinc-500">XP</span>
                <strong className="font-mono text-sm">{state.player.xp}</strong>
              </div>
              <div className="rounded-md bg-white/[0.04] p-3">
                <BookOpen className="mb-2 h-4 w-4 text-viet-yellow" />
                <span className="block text-[10px] uppercase text-zinc-500">Cards</span>
                <strong className="font-mono text-sm">{state.player.knowledge_unlocked.length}</strong>
              </div>
              <div className="rounded-md bg-white/[0.04] p-3">
                <Sparkles className="mb-2 h-4 w-4 text-viet-yellow" />
                <span className="block text-[10px] uppercase text-zinc-500">Rules</span>
                <strong className="font-mono text-sm">210</strong>
              </div>
            </div>
          </div>

          <GameLobby3D onEnter={(target) => setActiveTab(target)} />
        </section>

        {renderContent()}

        <RuntimePanel />
      </main>

      <AIMentor />
      <NotificationCenter />

      <footer className="relative z-10 border-t border-white/10 bg-black/30">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 Viet Market Arena. MVP mô phỏng giáo dục tài chính.</span>
          <span>Causal Engine v3.0 · Docker-ready · 3D lobby</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
