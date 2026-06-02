/**
 * ANALYTICS DASHBOARD
 * 
 * Comprehensive player stats, learning progress, and engagement metrics
 */

import React, { useMemo } from 'react';
import { useBadgeStore } from '../store/badgeStore';
import { useGameStore } from '../store/useGameStore';
import { useKnowledgeCardStore } from '../store/useKnowledgeCardStore';
import { usePhienChoStore } from '../store/phienChoStore';
import { usePortfolioStore } from '../store/portfolioStore';
import { useBusinessStore } from '../store/businessStore';
import { useNationalStore } from '../store/nationalStore';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';

interface DashboardStats {
  total_xp: number;
  xp_breakdown: Array<{ source: string; amount: number }>;
  games_played: number;
  avg_score: number;
  favorite_game: string;
  knowledge_cards_unlocked: number;
  knowledge_cards_total: number;
  quiz_attempts: number;
  quiz_pass_rate: number;
  badges_unlocked: number;
  badges_total: number;
  learning_paths_completed: Array<string>;
  session_duration_avg: number;
  last_session: Date | null;
}

export const AnalyticsDashboard: React.FC = () => {
  const gameStore = useGameStore();
  const badgeStore = useBadgeStore();
  const kcStore = useKnowledgeCardStore();
  const phienChoStore = usePhienChoStore();
  const portfolioStore = usePortfolioStore();
  const businessStore = useBusinessStore();
  const nationalStore = useNationalStore();

  const stats = useMemo((): DashboardStats => {
    // Calculate XP breakdown
    const xp_breakdown = [
      { source: 'Games', amount: gameStore.total_xp * 0.7 || 0 },
      { source: 'Quizzes', amount: gameStore.total_xp * 0.2 || 0 },
      { source: 'Badges', amount: badgeStore.getTotalXPBonus() },
      { source: 'Reading', amount: gameStore.total_xp * 0.1 || 0 },
    ];

    // Games played tracking
    const games_played = (gameStore.games_played_history?.length || 0);
    const avg_score = games_played > 0
      ? gameStore.games_played_history?.reduce((sum, g) => sum + (g.score || 0), 0) / games_played
      : 0;

    // Find favorite game
    const game_counts: Record<string, number> = {};
    gameStore.games_played_history?.forEach((g) => {
      game_counts[g.game_type] = (game_counts[g.game_type] || 0) + 1;
    });
    const favorite_game = Object.entries(game_counts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'None';

    return {
      total_xp: gameStore.total_xp || 0,
      xp_breakdown,
      games_played,
      avg_score: Math.round(avg_score),
      favorite_game,
      knowledge_cards_unlocked: kcStore.unlocked_cards?.length || 0,
      knowledge_cards_total: 50, // Phase 4 target
      quiz_attempts: kcStore.quiz_attempts || 0,
      quiz_pass_rate: kcStore.quiz_attempts > 0 ? Math.round((kcStore.quiz_passed / kcStore.quiz_attempts) * 100) : 0,
      badges_unlocked: badgeStore.getUnlockedBadgeCount(),
      badges_total: badgeStore.all_badges.length,
      learning_paths_completed: kcStore.completed_learning_paths || [],
      session_duration_avg: gameStore.avg_session_duration || 0,
      last_session: gameStore.last_session_date || null,
    };
  }, [gameStore, badgeStore, kcStore]);

  return (
    <div className="bg-slate-900 min-h-screen p-8 text-white">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">📊 Player Analytics</h1>
        <p className="text-slate-400">
          Last session: {stats.last_session ? format(stats.last_session, 'MMM d, yyyy HH:mm') : 'Never'}
        </p>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <MetricCard
          title="Total XP"
          value={stats.total_xp}
          icon="⭐"
          color="from-purple-600 to-purple-900"
        />
        <MetricCard
          title="Games Played"
          value={stats.games_played}
          icon="🎮"
          color="from-blue-600 to-blue-900"
        />
        <MetricCard
          title="Badges Unlocked"
          value={`${stats.badges_unlocked}/${stats.badges_total}`}
          icon="🏅"
          color="from-amber-600 to-amber-900"
        />
        <MetricCard
          title="Avg Score"
          value={stats.avg_score}
          icon="📈"
          color="from-green-600 to-green-900"
        />
      </div>

      {/* Learning Progress */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Knowledge Cards Progress */}
        <div className="bg-slate-800 rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4">📚 Learning Progress</h2>
          <div className="mb-4">
            <div className="flex justify-between mb-2">
              <span>Knowledge Cards</span>
              <span className="font-bold">{stats.knowledge_cards_unlocked}/{stats.knowledge_cards_total}</span>
            </div>
            <ProgressBar
              current={stats.knowledge_cards_unlocked}
              total={stats.knowledge_cards_total}
            />
          </div>
          <div className="mb-4">
            <div className="flex justify-between mb-2">
              <span>Quiz Pass Rate</span>
              <span className="font-bold">{stats.quiz_pass_rate}%</span>
            </div>
            <ProgressBar
              current={stats.quiz_pass_rate}
              total={100}
              color="text-green-500"
            />
          </div>
          <div>
            <p className="text-sm text-slate-400 mb-2">Learning Paths Completed:</p>
            <div className="flex flex-wrap gap-2">
              {stats.learning_paths_completed.length > 0 ? (
                stats.learning_paths_completed.map((path) => (
                  <span key={path} className="bg-green-600 px-3 py-1 rounded text-sm">
                    ✅ {path}
                  </span>
                ))
              ) : (
                <span className="text-slate-500">No paths completed yet</span>
              )}
            </div>
          </div>
        </div>

        {/* XP Breakdown */}
        <div className="bg-slate-800 rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4">⭐ XP Breakdown</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={stats.xp_breakdown}
                dataKey="amount"
                nameKey="source"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label
              >
                <Cell fill="#8b5cf6" />
                <Cell fill="#3b82f6" />
                <Cell fill="#f59e0b" />
                <Cell fill="#10b981" />
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Game Performance */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Favorite Game */}
        <div className="bg-slate-800 rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4">🎯 Favorite Game</h2>
          <div className="text-center">
            <p className="text-4xl mb-2">{getGameIcon(stats.favorite_game)}</p>
            <p className="text-2xl font-bold mb-2">{getGameName(stats.favorite_game)}</p>
            <p className="text-slate-400">Most played</p>
          </div>
        </div>

        {/* Session Stats */}
        <div className="bg-slate-800 rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4">⏱️ Session Statistics</h2>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-slate-400">Avg Session Duration</span>
              <span className="font-bold">{Math.round(stats.session_duration_avg)} min</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Quiz Attempts</span>
              <span className="font-bold">{stats.quiz_attempts}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Total Play Time</span>
              <span className="font-bold">~{Math.round((stats.games_played * stats.session_duration_avg) / 60)} hours</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Badges */}
      <div className="bg-slate-800 rounded-lg p-6">
        <h2 className="text-xl font-bold mb-4">🏆 Recent Badges</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {badgeStore.unlocked_badges.slice(-8).map((ub) => {
            const badge = badgeStore.all_badges.find((b) => b.id === ub.badge_id);
            if (!badge) return null;

            return (
              <div key={badge.id} className="text-center">
                <div className="text-4xl mb-2">{badge.icon}</div>
                <p className="text-sm font-bold">{badge.name}</p>
                <p className="text-xs text-slate-400 mt-1">+{badge.xp_bonus} XP</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/**
 * Metric Card Component
 */
const MetricCard: React.FC<{
  title: string;
  value: string | number;
  icon: string;
  color: string;
}> = ({ title, value, icon, color }) => (
  <div className={`bg-gradient-to-br ${color} rounded-lg p-6 text-white`}>
    <div className="text-3xl mb-2">{icon}</div>
    <p className="text-slate-300 text-sm">{title}</p>
    <p className="text-3xl font-bold">{value}</p>
  </div>
);

/**
 * Progress Bar Component
 */
const ProgressBar: React.FC<{
  current: number;
  total: number;
  color?: string;
}> = ({ current, total, color = 'text-blue-500' }) => {
  const percentage = Math.min((current / total) * 100, 100);

  return (
    <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
      <div
        className={`h-full ${color} rounded-full transition-all duration-300`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
};

/**
 * Helpers
 */
const getGameIcon = (gameType: string): string => {
  const icons: Record<string, string> = {
    phien_cho: '📈',
    hose: '📊',
    ceo: '🚀',
    parliament: '🏛️',
  };
  return icons[gameType] || '🎮';
};

const getGameName = (gameType: string): string => {
  const names: Record<string, string> = {
    phien_cho: 'Phiên Chợ',
    hose: 'HOSE',
    ceo: 'CEO Startup',
    parliament: 'Quốc Hội',
  };
  return names[gameType] || 'Unknown';
};

export default AnalyticsDashboard;
