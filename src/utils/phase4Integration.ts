/**
 * PHASE 4 INTEGRATION MODULE
 * 
 * Deploys 190 causal rules + 50+ Knowledge Cards into the game state
 * Wires badge unlock triggers to game events
 */

import { createRulesFromTemplates, createRuleFromTemplate } from './ruleFactory';
import { COMPLETE_RULE_CATALOG } from './ruleCatalog';
import { COMPLETE_KC_CATALOG } from './expandedKnowledgeCardCatalog';
import { useGameStore } from '../store/useGameStore';
import { useBadgeStore, checkBadgeUnlocks } from '../store/badgeStore';
import { useKnowledgeCardStore } from '../store/useKnowledgeCardStore';
import { CausalRule } from '../types/index';

/**
 * Initialize Phase 4 systems
 * Call this once on app startup after Phase 3 systems are ready
 */
export const initializePhase4 = async (): Promise<Phase4InitResult> => {
  const result: Phase4InitResult = {
    rules_deployed: 0,
    kcs_deployed: 0,
    badges_initialized: 0,
    errors: [],
    timestamp: new Date(),
  };

  try {
    // Step 1: Deploy all 190 causal rules
    console.log('🚀 Phase 4: Deploying 190 causal rules...');
    result.rules_deployed = deployAllRules();

    // Step 2: Load expanded Knowledge Cards
    console.log('📚 Phase 4: Loading 50+ Knowledge Cards...');
    result.kcs_deployed = deployAllKnowledgeCards();

    // Step 3: Initialize badge system
    console.log('🏅 Phase 4: Initializing badge system...');
    result.badges_initialized = initializeBadgeSystem();

    // Step 4: Wire up event listeners
    console.log('⚡ Phase 4: Wiring up event listeners...');
    setupEventListeners();

    console.log(`✅ Phase 4 initialization complete!`);
    console.log(`   - Rules deployed: ${result.rules_deployed}`);
    console.log(`   - Knowledge Cards loaded: ${result.kcs_deployed}`);
    console.log(`   - Badges initialized: ${result.badges_initialized}`);

    return result;
  } catch (error) {
    const errorMessage = `Phase 4 initialization failed: ${error}`;
    console.error(errorMessage);
    result.errors.push(errorMessage);
    return result;
  }
};

/**
 * Deploy all 190 causal rules to the game world
 */
const deployAllRules = (): number => {
  const gameStore = useGameStore.getState();
  let deployed = 0;

  try {
    // Convert rule templates to CausalRule objects
    const rules: CausalRule[] = COMPLETE_RULE_CATALOG.map((template) =>
      createRuleFromTemplate(template)
    );

    // Store rules in causal engine (simulated - in real impl would save to DB)
    if (!gameStore.world_rules) {
      gameStore.world_rules = [];
    }

    // Merge with existing rules (20 from Phase 1A already exist)
    const existing_ids = new Set(gameStore.world_rules.map((r) => r.id));
    const new_rules = rules.filter((r) => !existing_ids.has(r.id));

    gameStore.world_rules = [...gameStore.world_rules, ...new_rules];
    deployed = new_rules.length;

    console.log(`✅ Deployed ${deployed} new causal rules (total: ${gameStore.world_rules.length})`);

    return deployed;
  } catch (error) {
    console.error('Failed to deploy rules:', error);
    return 0;
  }
};

/**
 * Deploy all 50+ Knowledge Cards
 */
const deployAllKnowledgeCards = (): number => {
  const kcStore = useKnowledgeCardStore.getState();

  try {
    // Load KCs into store (will be persisted via Zustand middleware)
    const kcs_to_load = COMPLETE_KC_CATALOG;

    // Initialize KC store with expanded catalog
    kcStore.initializeKCs(kcs_to_load);

    console.log(`✅ Loaded ${kcs_to_load.length} Knowledge Cards`);

    return kcs_to_load.length;
  } catch (error) {
    console.error('Failed to load Knowledge Cards:', error);
    return 0;
  }
};

/**
 * Initialize badge system with all 18+ badges
 */
const initializeBadgeSystem = (): number => {
  const badgeStore = useBadgeStore.getState();

  try {
    badgeStore.initializeBadges();

    console.log(`✅ Initialized ${badgeStore.all_badges.length} badges`);

    return badgeStore.all_badges.length;
  } catch (error) {
    console.error('Failed to initialize badges:', error);
    return 0;
  }
};

/**
 * Wire up event listeners for badge unlocks and game progression
 */
const setupEventListeners = (): void => {
  const gameStore = useGameStore.getState();
  const badgeStore = useBadgeStore.getState();
  const kcStore = useKnowledgeCardStore.getState();

  // Listen to game completion events
  gameStore.on?.('game_completed', (event: any) => {
    const { game_type, score, xp_awarded } = event;

    // Check badge unlocks based on game performance
    if (game_type === 'phien_cho' && score >= 50) {
      checkBadgeUnlocks('phien_cho_50_return');
    }
    if (game_type === 'parliament' && score >= 80) {
      checkBadgeUnlocks('parliament_80_score');
    }
    if (game_type === 'ceo' && event.final_valuation >= 100000000) {
      checkBadgeUnlocks('startup_100m_valuation');
    }

    // Check XP milestones
    checkXPBadges(gameStore.total_xp || 0);

    // Check game count badges
    checkGameCountBadges(gameStore.games_played_history?.length || 0);
  });

  // Listen to KC unlock events
  kcStore.on?.('card_unlocked', (event: any) => {
    const { card_id } = event;

    // Check KC milestone badges
    const unlocked_count = kcStore.unlocked_cards?.length || 0;
    if (unlocked_count === 10) {
      checkBadgeUnlocks('knowledge_cards_10');
    }
  });

  // Listen to quiz completion
  kcStore.on?.('quiz_completed', (event: any) => {
    const { passed } = event;

    if (passed) {
      const passed_count = kcStore.quiz_passed || 0;

      // Check quiz milestones
      if (passed_count === 5) {
        checkBadgeUnlocks('quizzes_passed_5');
      }
      if (passed_count === 1 && kcStore.quiz_attempts === 1) {
        checkBadgeUnlocks('first_game');
      }

      // Check perfect score
      if (event.score === 100) {
        checkBadgeUnlocks('quiz_perfect_score');
      }
    }
  });

  console.log('⚡ Event listeners configured');
};

/**
 * Check XP milestone badges
 */
const checkXPBadges = (total_xp: number): void => {
  if (total_xp >= 100 && total_xp < 500) {
    checkBadgeUnlocks('xp_100');
  } else if (total_xp >= 500 && total_xp < 2000) {
    checkBadgeUnlocks('xp_500');
  } else if (total_xp >= 2000 && total_xp < 5000) {
    checkBadgeUnlocks('xp_2000');
  } else if (total_xp >= 5000) {
    checkBadgeUnlocks('xp_5000');
  }
};

/**
 * Check game count badges
 */
const checkGameCountBadges = (games_played: number): void => {
  const badgeStore = useBadgeStore.getState();

  // Check HOSE trades badge
  const phienChoStore = require('../store/phienChoStore').usePhienChoStore.getState();
  if (phienChoStore.games_played >= 50) {
    checkBadgeUnlocks('hose_50_trades');
  }

  // Check badge collector milestone
  const unlocked = badgeStore.getUnlockedBadgeCount();
  if (unlocked === 10) {
    checkBadgeUnlocks('badges_unlocked_10');
  } else if (unlocked === 20) {
    checkBadgeUnlocks('badges_unlocked_20');
  }
};

/**
 * Get Phase 4 deployment status
 */
export const getPhase4Status = (): Phase4Status => {
  const gameStore = useGameStore.getState();
  const kcStore = useKnowledgeCardStore.getState();
  const badgeStore = useBadgeStore.getState();

  return {
    rules_deployed: gameStore.world_rules?.length || 0,
    rules_total: COMPLETE_RULE_CATALOG.length,
    kcs_loaded: kcStore.all_cards?.length || 0,
    kcs_total: COMPLETE_KC_CATALOG.length,
    badges_total: badgeStore.all_badges.length,
    badges_unlocked: badgeStore.getUnlockedBadgeCount(),
    phase_4_ready: (gameStore.world_rules?.length || 0) > 50 && (kcStore.all_cards?.length || 0) > 20,
  };
};

/**
 * Validate Phase 4 deployment
 */
export const validatePhase4Deployment = (): ValidationReport => {
  const report: ValidationReport = {
    valid: true,
    checks: [],
    warnings: [],
  };

  const status = getPhase4Status();

  // Check 1: All rules deployed
  if (status.rules_deployed >= 190) {
    report.checks.push('✅ All 190+ causal rules deployed');
  } else {
    report.valid = false;
    report.checks.push(`❌ Only ${status.rules_deployed} rules deployed (need 190)`);
  }

  // Check 2: KCs loaded
  if (status.kcs_loaded >= 50) {
    report.checks.push('✅ All 50+ Knowledge Cards loaded');
  } else {
    report.warnings.push(`⚠️ Only ${status.kcs_loaded} KCs loaded (target 50+)`);
  }

  // Check 3: Badges initialized
  if (status.badges_total >= 18) {
    report.checks.push(`✅ ${status.badges_total} badges initialized`);
  } else {
    report.warnings.push(`⚠️ Only ${status.badges_total} badges (target 18+)`);
  }

  // Check 4: Badge unlocks working
  if (status.badges_unlocked > 0) {
    report.checks.push(`✅ Badge system active (${status.badges_unlocked} unlocked)`);
  } else {
    report.warnings.push('⚠️ No badges unlocked yet (check event listeners)');
  }

  return report;
};

/**
 * Log Phase 4 metrics for monitoring
 */
export const logPhase4Metrics = (): void => {
  const status = getPhase4Status();
  const validation = validatePhase4Deployment();

  console.log('\n=== PHASE 4 DEPLOYMENT METRICS ===');
  console.log(`Rules: ${status.rules_deployed}/${status.rules_total} deployed`);
  console.log(`KCs: ${status.kcs_loaded}/${status.kcs_total} loaded`);
  console.log(`Badges: ${status.badges_unlocked}/${status.badges_total} unlocked`);
  console.log(`Ready: ${status.phase_4_ready ? '✅ YES' : '❌ NO'}`);
  console.log('\nValidation Checks:');
  validation.checks.forEach((check) => console.log(`  ${check}`));
  if (validation.warnings.length > 0) {
    console.log('\nWarnings:');
    validation.warnings.forEach((warning) => console.log(`  ${warning}`));
  }
  console.log('===================================\n');
};

// ============================================================================
// TYPES
// ============================================================================

export interface Phase4InitResult {
  rules_deployed: number;
  kcs_deployed: number;
  badges_initialized: number;
  errors: string[];
  timestamp: Date;
}

export interface Phase4Status {
  rules_deployed: number;
  rules_total: number;
  kcs_loaded: number;
  kcs_total: number;
  badges_total: number;
  badges_unlocked: number;
  phase_4_ready: boolean;
}

export interface ValidationReport {
  valid: boolean;
  checks: string[];
  warnings: string[];
}

// ============================================================================
// EXPORT INITIALIZATION
// ============================================================================

// Initialize Phase 4 on module load
if (typeof window !== 'undefined') {
  // Delay initialization until game loads
  setTimeout(() => {
    initializePhase4().then((result) => {
      if (result.errors.length === 0) {
        logPhase4Metrics();
      } else {
        console.error('Phase 4 initialization had errors:', result.errors);
      }
    });
  }, 2000);
}
