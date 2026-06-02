import { BookOpen, Briefcase, LineChart, Play, RotateCcw, Siren, SunMedium } from 'lucide-react';
import GameCanvas from '../three/GameCanvas';
import { useSceneController } from '../three/useSceneController';

type LobbyTarget = 'hose' | 'phien_cho' | 'knowledge';

interface GameLobby3DProps {
  onEnter: (target: LobbyTarget) => void;
}

export function GameLobby3D({ onEnter }: GameLobby3DProps) {
  const scene = useSceneController();

  const enterHOSE = () => {
    scene.clearAllEvents();
    scene.switchToGame('sanHOSE');
    scene.setTimeOfDay('night');
    scene.updateMarket({ marketSentiment: 0.58, vnindex_trend: 'sideways' });
    scene.spawnCrowd(5, 'trader');
    scene.mentorSpeak();
    onEnter('hose');
  };

  const enterMarket = () => {
    scene.clearAllEvents();
    scene.switchToGame('phienCho');
    scene.setTimeOfDay('morning');
    scene.updateMarket({ marketSentiment: 0.72, weather: 'clear' });
    scene.spawnCrowd(8, 'customer');
    scene.mentorExcited();
    onEnter('phien_cho');
  };

  const enterKnowledge = () => {
    scene.clearAllEvents();
    scene.switchToGame('arena');
    scene.setTimeOfDay('evening');
    scene.updateMarket({ marketSentiment: 0.66 });
    scene.spawnCrowd(3, 'broker');
    scene.mentorSpeak();
    onEnter('knowledge');
  };

  return (
    <div className="relative min-h-[430px] overflow-hidden rounded-lg border border-white/10 bg-[#080a10] shadow-2xl shadow-black/30">
      <GameCanvas className="absolute inset-0" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(7,8,11,0.95),transparent_42%,rgba(7,8,11,0.16))]" />

      <div className="absolute right-4 top-4 flex flex-wrap justify-end gap-2">
        <button
          onClick={scene.triggerCrisis}
          className="inline-flex items-center gap-2 rounded-full border border-red-400/25 bg-red-500/10 px-3 py-1 text-[11px] font-bold text-red-200 backdrop-blur transition hover:bg-red-500/20"
        >
          <Siren className="h-3.5 w-3.5" />
          Crisis demo
        </button>
        <button
          onClick={scene.triggerVictory}
          className="inline-flex items-center gap-2 rounded-full border border-viet-yellow/25 bg-viet-yellow/10 px-3 py-1 text-[11px] font-bold text-viet-yellow backdrop-blur transition hover:bg-viet-yellow/20"
        >
          <SunMedium className="h-3.5 w-3.5" />
          Victory demo
        </button>
      </div>

      <div className="absolute bottom-4 left-4 right-4 grid gap-2 sm:grid-cols-3">
        <button
          onClick={enterHOSE}
          className="group flex items-center justify-between rounded-md border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-left text-xs font-bold text-emerald-200 backdrop-blur transition hover:border-emerald-300 hover:bg-emerald-400/20"
        >
          <span className="flex items-center gap-2">
            <LineChart className="h-4 w-4" />
            Vào máy tính HOSE
          </span>
          <Play className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
        </button>
        <button
          onClick={enterMarket}
          className="group flex items-center justify-between rounded-md border border-viet-yellow/20 bg-viet-yellow/10 px-3 py-2 text-left text-xs font-bold text-viet-yellow backdrop-blur transition hover:border-viet-yellow hover:bg-viet-yellow/20"
        >
          <span className="flex items-center gap-2">
            <Briefcase className="h-4 w-4" />
            Vào Phiên Chợ
          </span>
          <Play className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
        </button>
        <button
          onClick={enterKnowledge}
          className="group flex items-center justify-between rounded-md border border-viet-red/25 bg-viet-red/10 px-3 py-2 text-left text-xs font-bold text-red-200 backdrop-blur transition hover:border-viet-red hover:bg-viet-red/20"
        >
          <span className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Vào thư viện tri thức
          </span>
          <Play className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
        </button>
      </div>

      <div className="pointer-events-none absolute left-4 top-20 max-w-[230px] rounded-lg border border-white/10 bg-black/35 px-3 py-2 text-xs text-zinc-300 backdrop-blur">
        <div className="mb-1 inline-flex items-center gap-2 font-bold text-viet-yellow">
          <RotateCcw className="h-3.5 w-3.5 animate-spin-slow" />
          Dynamic scene system
        </div>
        <p className="leading-5 text-zinc-400">
          Không cần file .glb. Khi có model thật, đặt vào <span className="font-mono text-zinc-200">public/assets/models</span>.
        </p>
      </div>
    </div>
  );
}

export default GameLobby3D;
