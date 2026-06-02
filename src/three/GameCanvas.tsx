import { useEffect, useRef } from 'react';
import { SceneOrchestrator } from './SceneOrchestrator';
import { useWorldState } from './WorldStateStore';

interface GameCanvasProps {
  className?: string;
}

export default function GameCanvas({ className = '' }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const orchestratorRef = useRef<SceneOrchestrator | null>(null);
  const gamePhase = useWorldState((state) => state.gamePhase);
  const activeGame = useWorldState((state) => state.activeGame);

  useEffect(() => {
    if (!canvasRef.current) return;
    orchestratorRef.current = new SceneOrchestrator(canvasRef.current);

    const handleResize = () => orchestratorRef.current?.resize();
    window.addEventListener('resize', handleResize);
    const observer = new ResizeObserver(handleResize);
    if (canvasRef.current.parentElement) observer.observe(canvasRef.current.parentElement);

    return () => {
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
      orchestratorRef.current?.dispose();
      orchestratorRef.current = null;
    };
  }, []);

  const overlayClass =
    gamePhase === 'crisis'
      ? 'bg-red-900/20'
      : gamePhase === 'victory'
        ? 'bg-yellow-400/10'
        : 'bg-transparent';

  const sceneLabel: Record<string, string> = {
    arena: 'Viet Market Arena',
    sanHOSE: 'Sàn HOSE: vào máy tính để đặt lệnh',
    phienCho: 'Phiên Chợ: thương lượng và vận hành',
    ceoStartup: 'Văn phòng CEO',
    quocHoi: 'Quốc Hội Giả Lập',
  };

  return (
    <div className={`relative h-full w-full ${className}`}>
      <canvas ref={canvasRef} className="block h-full w-full" style={{ touchAction: 'none' }} />
      <div className={`pointer-events-none absolute inset-0 transition-all duration-700 ${overlayClass}`} />
      <div className="pointer-events-none absolute left-4 top-4 rounded-lg border border-viet-yellow/20 bg-black/45 px-3 py-2 backdrop-blur">
        <p className="text-[10px] font-black uppercase tracking-[0.22em] text-viet-yellow">3D Scene</p>
        <p className="mt-1 text-xs text-zinc-300">{sceneLabel[activeGame]}</p>
      </div>
      {gamePhase === 'crisis' && (
        <div className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 rounded-full bg-red-600 px-4 py-1 text-sm font-bold text-white shadow-lg shadow-red-950/40">
          Khủng hoảng thị trường
        </div>
      )}
    </div>
  );
}
