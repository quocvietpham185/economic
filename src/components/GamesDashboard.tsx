/**
 * GAME SELECTOR DASHBOARD
 * Main hub for selecting and launching games
 */

import React, { useState } from 'react';
import { PhienChoGame } from './games/PhienChoGame';
import { HOSEGame } from './games/HOSEGame';
import { CEOStartupGame } from './games/CEOStartupGame';
import { ParliamentGame } from './games/ParliamentGame';
import { useGameStore } from '../store/useGameStore';

type GameType = 'phien_cho' | 'hose' | 'ceo' | 'parliament' | null;

export const GamesDashboard: React.FC = () => {
  const [selectedGame, setSelectedGame] = useState<GameType>(null);
  const player = useGameStore((s) => s.player);
  const gameHistory = useGameStore((s) => s.gameHistory);

  const games = [
    {
      id: 'phien_cho',
      name: '📊 Phiên Chợ',
      subtitle: 'Trading Simulation',
      description: '5-day market trading game. Buy, hold, or sell to maximize profit.',
      color: 'from-emerald-600 to-emerald-800',
      icon: '📈',
      difficulty: 'Beginner',
    },
    {
      id: 'hose',
      name: '📈 HOSE',
      subtitle: 'Stock Trading',
      description: 'Trade real Vietnamese stocks with real-time market updates.',
      color: 'from-blue-600 to-blue-800',
      icon: '📊',
      difficulty: 'Intermediate',
    },
    {
      id: 'ceo',
      name: '🚀 CEO Startup',
      subtitle: 'Business Simulation',
      description: '12-month startup journey. Hire, market, raise funds, exit.',
      color: 'from-purple-600 to-purple-800',
      icon: '💼',
      difficulty: 'Intermediate',
    },
    {
      id: 'parliament',
      name: '🏛️ Quốc Hội',
      subtitle: 'Policy Decisions',
      description: 'Make economic policy decisions affecting national outcomes.',
      color: 'from-amber-600 to-amber-800',
      icon: '⚖️',
      difficulty: 'Advanced',
    },
  ];

  if (selectedGame === 'phien_cho') {
    return <PhienChoGame onGameEnd={() => setSelectedGame(null)} />;
  }

  if (selectedGame === 'hose') {
    return <HOSEGame onGameEnd={() => setSelectedGame(null)} />;
  }

  if (selectedGame === 'ceo') {
    return <CEOStartupGame onGameEnd={() => setSelectedGame(null)} />;
  }

  if (selectedGame === 'parliament') {
    return <ParliamentGame onGameEnd={() => setSelectedGame(null)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-12">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-400 mb-2">
            🎮 Market Arena v3.0
          </h1>
          <p className="text-slate-300 text-lg">
            Economic Education Through Interactive Simulation
          </p>
        </div>

        {/* Player Info */}
        <div className="flex justify-between items-center mb-8 bg-slate-800 border border-slate-700 rounded-lg p-6">
          <div>
            <p className="text-slate-400 text-sm">Player</p>
            <p className="text-2xl font-bold text-slate-100">{player.username}</p>
          </div>
          <div>
            <p className="text-slate-400 text-sm">Level</p>
            <p className="text-2xl font-bold text-blue-400">{player.level}</p>
          </div>
          <div>
            <p className="text-slate-400 text-sm">Total XP</p>
            <p className="text-2xl font-bold text-emerald-400">{player.totalXP.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-slate-400 text-sm">Games Played</p>
            <p className="text-2xl font-bold text-purple-400">{gameHistory.length}</p>
          </div>
        </div>
      </div>

      {/* Games Grid */}
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {games.map((game) => (
            <button
              key={game.id}
              onClick={() => setSelectedGame(game.id as GameType)}
              className={`group relative overflow-hidden rounded-lg p-6 text-left transition-transform hover:scale-105`}
            >
              {/* Background gradient */}
              <div className={`absolute inset-0 bg-gradient-to-br ${game.color} opacity-80 group-hover:opacity-100 transition`}></div>

              {/* Border */}
              <div className="absolute inset-0 border-2 border-white/20 group-hover:border-white/50 transition rounded-lg"></div>

              {/* Content */}
              <div className="relative z-10">
                <p className="text-4xl mb-2">{game.icon}</p>
                <h3 className="text-2xl font-bold text-white mb-1">{game.name}</h3>
                <p className="text-sm text-white/80 mb-3">{game.subtitle}</p>
                <p className="text-xs text-white/70 mb-4">{game.description}</p>

                <div className="flex justify-between items-center mt-4">
                  <span className="text-xs font-bold bg-white/20 px-3 py-1 rounded-full text-white">
                    {game.difficulty}
                  </span>
                  <span className="text-white group-hover:translate-x-2 transition">→</span>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Recent Games */}
        {gameHistory.length > 0 && (
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <h2 className="text-2xl font-bold text-slate-100 mb-6">📜 Lịch sử trò chơi</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {gameHistory.slice(0, 8).map((record, idx) => (
                <div key={idx} className="bg-slate-700 border border-slate-600 rounded p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-bold text-slate-100">{record.gameType}</p>
                      <p className="text-sm text-slate-400">
                        {new Date(record.timestamp).toLocaleDateString('vi-VN')}
                      </p>
                    </div>
                    <p className="text-emerald-400 font-bold text-lg">+{record.xpEarned} XP</p>
                  </div>
                  {record.score && (
                    <p className="text-sm text-slate-300 mt-2">
                      Score: <span className="font-bold text-amber-400">{record.score}</span>
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GamesDashboard;
