/**
 * GAME CONTAINER
 * 
 * Wrapper component for all 4 game modules.
 * Handles:
 * - Real-time world state subscriptions
 * - Rule trigger notifications
 * - Error states + loading
 * - Player decision logging
 */

import React, { useEffect, useState } from 'react';
import { useGameStore } from '../store/useGameStore';
import { getWorldStateUpdater } from '../services/market/worldStateUpdater';
import type { WorldEvent, CausalRule } from '../types';

interface GameContainerProps {
  gameType: 'phien_cho' | 'hose' | 'ceo' | 'quoc_hoi';
  children: React.ReactNode;
}

interface GameContextValue {
  isLiveUpdating: boolean;
  lastUpdate: Date | null;
  lastTriggeredRule: CausalRule | null;
  lastEvent: WorldEvent | null;
  eventsQueue: WorldEvent[];
}

export const GameContext = React.createContext<GameContextValue | null>(null);

export const GameContainer: React.FC<GameContainerProps> = ({ gameType, children }) => {
  const gameStore = useGameStore();
  const [isLiveUpdating, setIsLiveUpdating] = useState(false);
  const [lastTriggeredRule, setLastTriggeredRule] = useState<CausalRule | null>(null);
  const [lastEvent, setLastEvent] = useState<WorldEvent | null>(null);
  const [eventsQueue, setEventsQueue] = useState<WorldEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Initialize game and world state subscriptions
   */
  useEffect(() => {
    try {
      setLoading(true);
      setError(null);

      // Start world state updater if not running
      const updater = getWorldStateUpdater();
      if (!updater.isRunning()) {
        updater.start();
        console.log('[GameContainer] Started world state updater');
      }

      // Set live updating flag
      setIsLiveUpdating(updater.isRunning());

      // Subscribe to Zustand store changes
      const unsubscribe = useGameStore.subscribe(
        (state) => state.state,
        (newState) => {
          console.log(`[GameContainer/${gameType}] World state updated`);

          // Check if new events were added
          if (newState.active_events && newState.active_events.length > 0) {
            const latestEvent = newState.active_events[0];
            setLastEvent(latestEvent);

            // Add to queue if not already there
            setEventsQueue((prev) => {
              const alreadyInQueue = prev.some((e) => e.id === latestEvent.id);
              return alreadyInQueue ? prev : [latestEvent, ...prev].slice(0, 10);
            });
          }

          // Update last triggered rule from mentor
          if (gameStore.activeMentorRule) {
            setLastTriggeredRule(gameStore.activeMentorRule);
          }
        }
      );

      setLoading(false);

      // Cleanup on unmount
      return () => {
        unsubscribe();
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to initialize game container';
      setError(message);
      setLoading(false);
    }
  }, [gameType]);

  /**
   * Render states
   */
  if (loading) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500 mx-auto mb-4"></div>
          <p className="text-slate-300 font-medium">Đang khởi động {gameType}...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-gradient-to-br from-red-900 to-red-800">
        <div className="text-center p-8 bg-red-900/50 rounded-lg border border-red-700">
          <h2 className="text-red-200 font-bold text-xl mb-2">⚠️ Lỗi khởi động</h2>
          <p className="text-red-300 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded transition"
          >
            Tải lại trang
          </button>
        </div>
      </div>
    );
  }

  return (
    <GameContext.Provider
      value={{
        isLiveUpdating,
        lastUpdate: getWorldStateUpdater().getLastUpdateTime(),
        lastTriggeredRule,
        lastEvent,
        eventsQueue,
      }}
    >
      <div className="relative w-full">
        {/* Live update indicator */}
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-slate-900/80 backdrop-blur px-4 py-2 rounded-lg border border-slate-700">
          <div className={`w-2 h-2 rounded-full ${isLiveUpdating ? 'bg-emerald-500 animate-pulse' : 'bg-slate-500'}`}></div>
          <span className="text-xs font-mono text-slate-300">
            {isLiveUpdating ? '🟢 Thị trường sống' : '⚫ Chế độ offline'}
          </span>
        </div>

        {/* Game content */}
        <div className="w-full">
          {children}
        </div>

        {/* Event notification stack */}
        {lastEvent && (
          <div className="fixed bottom-4 right-4 z-40 max-w-sm">
            <EventNotification
              event={lastEvent}
              rule={lastTriggeredRule}
              onDismiss={() => setLastEvent(null)}
            />
          </div>
        )}
      </div>
    </GameContext.Provider>
  );
};

/**
 * Event Notification Component
 */
interface EventNotificationProps {
  event: WorldEvent;
  rule: CausalRule | null;
  onDismiss: () => void;
}

const EventNotification: React.FC<EventNotificationProps> = ({ event, rule, onDismiss }) => {
  const severityColors: Record<number, string> = {
    1: 'bg-slate-700 border-slate-600',
    2: 'bg-blue-800 border-blue-600',
    3: 'bg-amber-800 border-amber-600',
    4: 'bg-orange-800 border-orange-600',
    5: 'bg-red-800 border-red-600',
  };

  const severityIcons: Record<number, string> = {
    1: '📊',
    2: '📈',
    3: '⚠️',
    4: '🔴',
    5: '🚨',
  };

  return (
    <div
      className={`p-4 rounded-lg border ${severityColors[event.severity]} backdrop-blur bg-opacity-90 shadow-lg animate-in slide-in-from-right-4 fade-in`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">{severityIcons[event.severity]}</span>
            <p className="font-bold text-slate-100 text-sm">
              {event.description_vn}
            </p>
          </div>

          {rule && (
            <div className="mt-2 p-2 bg-black/30 rounded border border-slate-600">
              <p className="text-xs font-mono text-emerald-300">
                📚 {rule.name}
              </p>
              <p className="text-xs text-slate-300 mt-1 line-clamp-2">
                {rule.lesson_excerpt}
              </p>
            </div>
          )}

          <p className="text-xs text-slate-400 mt-2">
            {event.started_at instanceof Date
              ? event.started_at.toLocaleTimeString('vi-VN')
              : new Date(event.started_at).toLocaleTimeString('vi-VN')}
          </p>
        </div>

        <button
          onClick={onDismiss}
          className="text-slate-400 hover:text-slate-200 transition text-lg"
        >
          ✕
        </button>
      </div>
    </div>
  );
};

/**
 * Hook to use game context within game components
 */
export const useGameContext = (): GameContextValue => {
  const context = React.useContext(GameContext);
  if (!context) {
    throw new Error('useGameContext must be used within GameContainer');
  }
  return context;
};
