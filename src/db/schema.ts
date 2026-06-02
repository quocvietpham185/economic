import { pgTable, text, serial, integer, numeric, timestamp, uuid, boolean, json, varchar, index } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

// === USERS & AUTHENTICATION ===
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: text('email').unique().notNull(),
  username: text('username').unique().notNull(),
  auth_method: varchar('auth_method', { length: 50 }).default('google'), // 'google', 'facebook', 'email'
  created_at: timestamp('created_at').defaultNow(),
  updated_at: timestamp('updated_at').defaultNow(),
});

// === GAME STATE & WORLD STATE ===
export const worldStateSnapshots = pgTable('world_state_snapshots', {
  id: uuid('id').defaultRandom().primaryKey(),
  timestamp: timestamp('timestamp').defaultNow(),
  macro_data: json('macro_data').notNull(), // Macro conditions
  active_events: json('active_events').notNull(), // Active world events
  metadata: json('metadata'), // For debugging/analysis
  created_at: timestamp('created_at').defaultNow(),
}, (table) => [
  index('idx_world_state_timestamp').on(table.timestamp),
]);

export const causalChainEvents = pgTable('causal_chain_events', {
  id: uuid('id').defaultRandom().primaryKey(),
  player_id: uuid('player_id').references(() => users.id).notNull(),
  rule_id: varchar('rule_id', { length: 20 }).notNull(), // "CR_001"
  trigger_source: varchar('trigger_source', { length: 50 }), // "api_real" | "player_action" | "world_event"
  game_context: varchar('game_context', { length: 30 }), // "san_hose" | "ceo_startup" | "phien_cho"
  magnitude: numeric('magnitude'), // Effect strength
  player_level: integer('player_level'),
  player_action: json('player_action'), // What player did to trigger
  outcome: json('outcome'), // Result
  lesson_shown: boolean('lesson_shown').default(false),
  lesson_read: boolean('lesson_read').default(false),
  quiz_attempted: boolean('quiz_attempted').default(false),
  quiz_passed: boolean('quiz_passed').default(false),
  xp_earned: integer('xp_earned').default(0),
  created_at: timestamp('created_at').defaultNow(),
}, (table) => [
  index('idx_causal_player').on(table.player_id),
  index('idx_causal_rule').on(table.rule_id),
  index('idx_causal_player_rule').on(table.player_id, table.rule_id),
  index('idx_causal_game_context').on(table.game_context),
]);

// === PORTFOLIOS (for HOSE game) ===
export const portfolios = pgTable('portfolios', {
  id: uuid('id').defaultRandom().primaryKey(),
  player_id: uuid('player_id').references(() => users.id).notNull(),
  game_type: varchar('game_type', { length: 50 }).notNull(), // "san_hose" | "phien_cho" | "ceo_startup"
  cash_vnd: numeric('cash_vnd').default('0'),
  total_equity: numeric('total_equity').default('0'),
  portfolio_data: json('portfolio_data'), // Holdings, positions
  pnl: numeric('pnl').default('0'),
  pnl_pct: numeric('pnl_pct').default('0'),
  created_at: timestamp('created_at').defaultNow(),
  updated_at: timestamp('updated_at').defaultNow(),
}, (table) => [
  index('idx_portfolio_player').on(table.player_id),
  index('idx_portfolio_game').on(table.game_type),
]);

// === LEADERBOARD ===
export const leaderboard = pgTable('leaderboard', {
  id: uuid('id').defaultRandom().primaryKey(),
  player_id: uuid('player_id').references(() => users.id).notNull(),
  game_type: varchar('game_type', { length: 50 }).notNull(),
  username: text('username').notNull(),
  rank: integer('rank'),
  score: numeric('score').default('0'),
  pnl_pct: numeric('pnl_pct').default('0'),
  total_xp: integer('total_xp').default(0),
  level: integer('level').default(0),
  badges_count: integer('badges_count').default(0),
  updated_at: timestamp('updated_at').defaultNow(),
}, (table) => [
  index('idx_leaderboard_game').on(table.game_type),
  index('idx_leaderboard_score').on(table.score),
]);

// === KNOWLEDGE CARDS (Learning system) ===
export const knowledgeCardsUnlocked = pgTable('knowledge_cards_unlocked', {
  id: uuid('id').defaultRandom().primaryKey(),
  player_id: uuid('player_id').references(() => users.id).notNull(),
  card_id: varchar('card_id', { length: 30 }).notNull(), // "KC_DCF_BASICS"
  unlock_reason: varchar('unlock_reason', { length: 50 }), // "rule_trigger" | "lesson_completed" | "quiz_passed"
  related_rule_id: varchar('related_rule_id', { length: 20 }), // CR_* that triggered unlock
  unlocked_at: timestamp('unlocked_at').defaultNow(),
}, (table) => [
  index('idx_kc_player').on(table.player_id),
  index('idx_kc_card').on(table.card_id),
]);

// === GAME STATES (persistent game progress) ===
export const gameStates = pgTable('game_states', {
  id: uuid('id').defaultRandom().primaryKey(),
  player_id: uuid('player_id').references(() => users.id).notNull(),
  game_type: varchar('game_type', { length: 50 }).notNull(), // "san_hose" | "phien_cho" | "ceo_startup" | "quoc_hoi"
  game_data: json('game_data').notNull(), // Full game state
  is_active: boolean('is_active').default(true),
  created_at: timestamp('created_at').defaultNow(),
  updated_at: timestamp('updated_at').defaultNow(),
}, (table) => [
  index('idx_game_player').on(table.player_id),
  index('idx_game_type').on(table.game_type),
]);

// === MARKET DATA CACHE (for historical data) ===
export const marketDataCache = pgTable('market_data_cache', {
  id: uuid('id').defaultRandom().primaryKey(),
  ticker: varchar('ticker', { length: 20 }).notNull(),
  price: numeric('price').notNull(),
  volume: numeric('volume'),
  timestamp: timestamp('timestamp').notNull(),
  source: varchar('source', { length: 50 }), // "vndirect" | "binance" | "sjc"
  cached_at: timestamp('cached_at').defaultNow(),
}, (table) => [
  index('idx_market_ticker').on(table.ticker),
  index('idx_market_timestamp').on(table.timestamp),
  index('idx_market_source').on(table.source),
]);

// === MARKET EVENTS (News & triggers) ===
export const marketEvents = pgTable('market_events', {
  id: uuid('id').defaultRandom().primaryKey(),
  event_type: varchar('event_type', { length: 50 }).notNull(), // "gdp", "interest_rate", "earnings", etc
  headline: text('headline').notNull(),
  description: text('description'),
  source: varchar('source', { length: 50 }), // "cafef" | "vnexpress" | "sbv" | "api_real"
  severity: integer('severity'), // 1-5
  triggered_rules: json('triggered_rules'), // Array of rule IDs
  processed: boolean('processed').default(false),
  created_at: timestamp('created_at').defaultNow(),
}, (table) => [
  index('idx_event_type').on(table.event_type),
  index('idx_event_processed').on(table.processed),
]);
