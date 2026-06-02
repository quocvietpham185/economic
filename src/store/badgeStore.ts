/**
 * BADGE STORE
 * 
 * Zustand store for managing player achievement badges
 * Tracks unlocked badges, XP bonuses, and achievement progress
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlock_condition: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  xp_bonus: number;
}

export interface UnlockedBadge {
  badge_id: string;
  unlocked_at: Date;
  progress?: number; // For partial progress badges (0-100)
}

interface BadgeState {
  all_badges: Badge[];
  unlocked_badges: UnlockedBadge[];

  // Actions
  initializeBadges: () => void;
  unlockBadge: (badge_id: string, reason: string) => boolean;
  isBadgeUnlocked: (badge_id: string) => boolean;
  getBadgesByRarity: (rarity: string) => Badge[];
  getUnlockedBadgeCount: () => number;
  getTotalXPBonus: () => number;
  updateBadgeProgress: (badge_id: string, progress: number) => void;
  getAvailableBadges: () => Badge[]; // Badges the player can still unlock
}

/**
 * All available badges in the game
 */
const ALL_BADGES: Badge[] = [
  // Milestone badges
  {
    id: 'BADGE_FIRST_GAME',
    name: '🎮 First Trade',
    description: 'Play your first game',
    icon: '🎮',
    unlock_condition: 'first_game_completed',
    rarity: 'common',
    xp_bonus: 10,
  },
  {
    id: 'BADGE_STARTER',
    name: '🌱 Novice Trader',
    description: 'Earn 100 XP',
    icon: '🌱',
    unlock_condition: 'xp >= 100',
    rarity: 'common',
    xp_bonus: 10,
  },
  {
    id: 'BADGE_INVESTOR',
    name: '📈 Emerging Investor',
    description: 'Earn 500 XP',
    icon: '📈',
    unlock_condition: 'xp >= 500',
    rarity: 'uncommon',
    xp_bonus: 25,
  },
  {
    id: 'BADGE_MASTER',
    name: '🏆 Market Master',
    description: 'Earn 2000 XP',
    icon: '🏆',
    unlock_condition: 'xp >= 2000',
    rarity: 'rare',
    xp_bonus: 50,
  },
  {
    id: 'BADGE_EXPERT',
    name: '👑 Market Expert',
    description: 'Earn 5000 XP',
    icon: '👑',
    unlock_condition: 'xp >= 5000',
    rarity: 'epic',
    xp_bonus: 100,
  },

  // Game-specific badges
  {
    id: 'BADGE_DIAMOND_HANDS',
    name: '💎 Diamond Hands',
    description: 'Win Phiên Chợ with 50%+ return',
    icon: '💎',
    unlock_condition: 'phien_cho_return >= 50',
    rarity: 'epic',
    xp_bonus: 75,
  },
  {
    id: 'BADGE_HOSE_LEGEND',
    name: '📊 HOSE Legend',
    description: 'Make 50 successful HOSE trades',
    icon: '📊',
    unlock_condition: 'hose_trades >= 50',
    rarity: 'rare',
    xp_bonus: 60,
  },
  {
    id: 'BADGE_STARTUP_FOUNDER',
    name: '🚀 Startup Founder',
    description: 'Successfully exit a startup at 100M+ valuation',
    icon: '🚀',
    unlock_condition: 'ceo_exit_valuation >= 100000000',
    rarity: 'epic',
    xp_bonus: 80,
  },
  {
    id: 'BADGE_POLICY_MASTER',
    name: '🏛️ Policy Master',
    description: 'Score 80+ on Parliament game',
    icon: '🏛️',
    unlock_condition: 'parliament_score >= 80',
    rarity: 'rare',
    xp_bonus: 65,
  },

  // Learning badges
  {
    id: 'BADGE_SCHOLAR',
    name: '📚 Scholar',
    description: 'Unlock 10 Knowledge Cards',
    icon: '📚',
    unlock_condition: 'knowledge_cards_unlocked >= 10',
    rarity: 'uncommon',
    xp_bonus: 30,
  },
  {
    id: 'BADGE_QUIZ_MASTER',
    name: '🎯 Quiz Master',
    description: 'Pass 5 quizzes',
    icon: '🎯',
    unlock_condition: 'quizzes_passed >= 5',
    rarity: 'rare',
    xp_bonus: 50,
  },
  {
    id: 'BADGE_LEARNING_PATH',
    name: '🧭 Learning Path Complete',
    description: 'Complete a full learning path',
    icon: '🧭',
    unlock_condition: 'learning_path_complete',
    rarity: 'rare',
    xp_bonus: 60,
  },
  {
    id: 'BADGE_PERFECT_SCORE',
    name: '⭐ Perfect Score',
    description: 'Score 100% on a quiz',
    icon: '⭐',
    unlock_condition: 'quiz_perfect_score',
    rarity: 'epic',
    xp_bonus: 75,
  },

  // Streak badges
  {
    id: 'BADGE_STREAK_7',
    name: '🔥 7-Day Streak',
    description: 'Play 7 consecutive days',
    icon: '🔥',
    unlock_condition: 'consecutive_days >= 7',
    rarity: 'uncommon',
    xp_bonus: 35,
  },
  {
    id: 'BADGE_STREAK_30',
    name: '💪 30-Day Streak',
    description: 'Play 30 consecutive days',
    icon: '💪',
    unlock_condition: 'consecutive_days >= 30',
    rarity: 'rare',
    xp_bonus: 75,
  },

  // Special badges
  {
    id: 'BADGE_EARLY_ADOPTER',
    name: '🌟 Early Adopter',
    description: 'Play before official launch',
    icon: '🌟',
    unlock_condition: 'early_adopter',
    rarity: 'legendary',
    xp_bonus: 150,
  },
  {
    id: 'BADGE_COLLECTOR',
    name: '🎖️ Badge Collector',
    description: 'Unlock 10 badges',
    icon: '🎖️',
    unlock_condition: 'badges_unlocked >= 10',
    rarity: 'epic',
    xp_bonus: 100,
  },
  {
    id: 'BADGE_LEGENDARY',
    name: '🏅 Legendary',
    description: 'Unlock 20+ badges',
    icon: '🏅',
    unlock_condition: 'badges_unlocked >= 20',
    rarity: 'legendary',
    xp_bonus: 200,
  },
];

/**
 * Zustand badge store
 */
export const useBadgeStore = create<BadgeState>()(
  persist(
    (set, get) => ({
      all_badges: ALL_BADGES,
      unlocked_badges: [],

      initializeBadges: () => {
        set({
          all_badges: ALL_BADGES,
          unlocked_badges: [],
        });
      },

      unlockBadge: (badge_id: string, reason: string): boolean => {
        const state = get();
        const badge = state.all_badges.find((b) => b.id === badge_id);

        if (!badge) {
          console.error(`Badge not found: ${badge_id}`);
          return false;
        }

        // Check if already unlocked
        if (state.isBadgeUnlocked(badge_id)) {
          console.warn(`Badge already unlocked: ${badge_id}`);
          return false;
        }

        // Unlock the badge
        set((state) => ({
          unlocked_badges: [
            ...state.unlocked_badges,
            {
              badge_id,
              unlocked_at: new Date(),
            },
          ],
        }));

        console.log(`🏅 Badge unlocked: ${badge.name} (${reason})`);
        return true;
      },

      isBadgeUnlocked: (badge_id: string): boolean => {
        const state = get();
        return state.unlocked_badges.some((b) => b.badge_id === badge_id);
      },

      getBadgesByRarity: (rarity: string): Badge[] => {
        const state = get();
        return state.all_badges.filter((b) => b.rarity === rarity);
      },

      getUnlockedBadgeCount: (): number => {
        const state = get();
        return state.unlocked_badges.length;
      },

      getTotalXPBonus: (): number => {
        const state = get();
        return state.unlocked_badges.reduce((total, ub) => {
          const badge = state.all_badges.find((b) => b.id === ub.badge_id);
          return total + (badge?.xp_bonus || 0);
        }, 0);
      },

      updateBadgeProgress: (badge_id: string, progress: number): void => {
        const state = get();
        const badgeIndex = state.unlocked_badges.findIndex(
          (b) => b.badge_id === badge_id
        );

        if (badgeIndex >= 0) {
          const updated = [...state.unlocked_badges];
          updated[badgeIndex].progress = Math.min(100, Math.max(0, progress));
          set({ unlocked_badges: updated });
        }
      },

      getAvailableBadges: (): Badge[] => {
        const state = get();
        const unlockedIds = new Set(state.unlocked_badges.map((b) => b.badge_id));
        return state.all_badges.filter((b) => !unlockedIds.has(b.id));
      },
    }),
    {
      name: 'badge-store',
    }
  )
);

/**
 * Badge unlock trigger - call from various game/learning events
 */
export const checkBadgeUnlocks = (
  trigger: string,
  value: any = null
): void => {
  const store = useBadgeStore.getState();

  const triggerMap: Record<string, string> = {
    first_game: 'BADGE_FIRST_GAME',
    xp_100: 'BADGE_STARTER',
    xp_500: 'BADGE_INVESTOR',
    xp_2000: 'BADGE_MASTER',
    xp_5000: 'BADGE_EXPERT',
    phien_cho_50_return: 'BADGE_DIAMOND_HANDS',
    hose_50_trades: 'BADGE_HOSE_LEGEND',
    startup_100m_valuation: 'BADGE_STARTUP_FOUNDER',
    parliament_80_score: 'BADGE_POLICY_MASTER',
    knowledge_cards_10: 'BADGE_SCHOLAR',
    quizzes_passed_5: 'BADGE_QUIZ_MASTER',
    learning_path_complete: 'BADGE_LEARNING_PATH',
    quiz_perfect_score: 'BADGE_PERFECT_SCORE',
    consecutive_days_7: 'BADGE_STREAK_7',
    consecutive_days_30: 'BADGE_STREAK_30',
    early_adopter: 'BADGE_EARLY_ADOPTER',
    badges_unlocked_10: 'BADGE_COLLECTOR',
    badges_unlocked_20: 'BADGE_LEGENDARY',
  };

  const badgeId = triggerMap[trigger];
  if (badgeId) {
    store.unlockBadge(badgeId, trigger);
  }
};
