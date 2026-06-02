export interface MacroIndicators {
  vnindex: number;
  vnindex_change_pct: number;
  usd_vnd: number;
  gold_sjc: number;
  inflation_rate: number;
  policy_rate: number;
  gdp_growth: number;
  fdi_flow: 'inflow' | 'outflow' | 'neutral';
  market_sentiment: 'bull' | 'bear' | 'sideways';
  liquidity_condition: 'tight' | 'normal' | 'loose';
}

export interface PortfolioItem {
  id: string;
  name: string;
  symbol: string;
  type: 'stock' | 'gold' | 'cash';
  quantity: number;
  avgBuyPrice: number;
  currentPrice: number;
  unrealized_loss_pct?: number; // derived
}

export interface BusinessState {
  type: 'export_oriented' | 'import_oriented' | 'retail';
  relies_on_imports: boolean;
  has_international_suppliers: boolean;
  export_revenue: number;
  import_cost: number;
  logistics_cost: number;
  transport_cost: number;
  brand_score: number;
  revenue: number;
  customer_churn: number;
  customer_spending_index: number;
  efficiency_score: number;
  roe: number;
  runway_months: number;
  valuation: number;
}

export interface Decision {
  id: string;
  timestamp: string;
  description: string;
  xpAwarded: number;
}

export interface CausalEvent {
  id: string;
  name: string;
  timestamp: string;
  description: string;
}

export interface WorldState {
  macro: MacroIndicators;
  active_events: WorldEvent[];
  player: {
    id: string;
    level: 0 | 1 | 2 | 3 | 4;
    xp: number;
    cash_vnd: number;
    portfolio: PortfolioItem[];
    business?: BusinessState;
    knowledge_unlocked: string[];
    badges: string[];
    decisions_history: Decision[];
    consecutive_wins: number;
    consecutive_losses: number;
  };
  causal_chain: CausalEvent[];
}

export type EventType =
  | 'interest_rate'
  | 'inflation'
  | 'exchange_rate'
  | 'fed_rate'
  | 'gdp'
  | 'geopolitical'
  | 'trade_balance'
  | 'oil_price'
  | 'credit_growth'
  | 'earnings_surprise'
  | 'ipo'
  | 'media_crisis'
  | 'custom';

export interface WorldEvent {
  id: string;
  type: EventType;
  severity: 1 | 2 | 3 | 4 | 5;
  source: 'api_real' | 'game_generated' | 'player_action';
  description_vn: string;
  started_at: string;
  duration_hours: number;
  affected_sectors: string[];
  causal_rule_ids: string[];
}

export interface Condition {
  field: string;
  operator: 'INCREASE' | 'DECREASE' | 'GREATER_THAN' | 'LESS_THAN' | 'CHANGE_TO' | 'SURGE' | 'SPIKE' | 'EXCEED_EXPECTATION' | 'EXCEED' | 'NEW_EVENT' | 'TRUE' | 'EQUALS';
  threshold?: number;
  value?: string;
  field2?: string;
  threshold_pct?: number;
  contains?: string[];
}

export interface Effect {
  target: string;
  change: 'INCREASE' | 'DECREASE' | 'SHIFT_TOWARD_BEAR' | 'SHIFT_TOWARD_BULL' | 'SHIFT_TO_SELL' | 'SHIFT_TO_OUTFLOW' | 'INFLOW' | 'POSITIVE' | 'MIXED' | 'DISRUPTED' | 'DECREASE_PRESSURE' | 'HIGH_WARNING' | 'AWARD_BONUS' | 'FLAG_BIAS' | 'DECREASE_COST' | 'AMPLIFY' | 'SET';
  formula?: string;
  description?: string;
  condition?: string;
  winners?: string[];
  losers?: string[];
  sectors?: string[];
  duration_days?: number;
  amount?: number;
  warning?: string;
}

export interface MagnitudeRule {
  if: string;
  multiply?: number;
  trigger_special_event?: string;
}

export interface CausalRule {
  id: string;
  name: string;
  source: string;
  group: string;
  trigger_conditions: Condition[];
  effects: Effect[];
  magnitude_modifiers?: MagnitudeRule[];
  cascade_rules?: string[];
  player_level_required: 0 | 1 | 2 | 3 | 4;
  knowledge_card_reward: string | null;
  lesson_excerpt: string;
  lesson_source_citation: string;
}

export interface KnowledgeCard {
  id: string;
  title: string;
  group: string;
  source: string;
  excerpt: string;
  citation: string;
}
