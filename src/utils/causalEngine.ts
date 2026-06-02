import type { WorldState, WorldEvent, CausalRule, Condition, Effect, CausalEvent } from '../types';
import { CAUSAL_RULES } from './causalRules';

// Helper to check if a condition matches an event or state
export function matchesEvent(event: WorldEvent, cond: Condition, state: WorldState): boolean {
  // If the condition specifies a field, check the current state or the event type
  if (cond.field) {
    const isMacroField = cond.field.startsWith('macro.');
    const isPlayerField = cond.field.startsWith('player.');
    const isBusinessField = cond.field.startsWith('business.');

    let currentValue: any;

    if (isMacroField) {
      const macroKey = cond.field.replace('macro.', '') as keyof typeof state.macro;
      currentValue = state.macro[macroKey];
    } else if (isPlayerField) {
      if (cond.field === 'player.has_stock_at_loss') {
        currentValue = state.player.portfolio.some(item => {
          if (item.type === 'stock') {
            const lossPct = ((item.avgBuyPrice - item.currentPrice) / item.avgBuyPrice) * 100;
            return lossPct > 10; // Lỗ trên 10%
          }
          return false;
        }) ? 'TRUE' : 'FALSE';
      } else if (cond.field === 'player.consecutive_wins') {
        currentValue = state.player.consecutive_wins;
      } else if (cond.field === 'player.level') {
        currentValue = state.player.level;
      }
    } else if (isBusinessField && state.player.business) {
      const bizKey = cond.field.replace('business.', '') as keyof typeof state.player.business;
      currentValue = state.player.business[bizKey];
    }

    // Check operator
    switch (cond.operator) {
      case 'INCREASE':
        // Matches if this event represents an increase in the same category
        return event.type === getEventTypeFromField(cond.field) && event.severity > 0;
      case 'DECREASE':
        return event.type === getEventTypeFromField(cond.field) && event.severity > 0;
      case 'GREATER_THAN':
        return Number(currentValue) > (cond.threshold ?? 0);
      case 'LESS_THAN':
        return Number(currentValue) < (cond.threshold ?? 0);
      case 'CHANGE_TO':
        return String(currentValue).toLowerCase() === String(cond.value).toLowerCase();
      case 'EQUALS':
        return String(currentValue) === String(cond.value);
      case 'TRUE':
        return currentValue === 'TRUE' || currentValue === true;
      case 'SURGE':
      case 'SPIKE':
        return event.type === getEventTypeFromField(cond.field) && event.severity >= 3;
      default:
        break;
    }
  }

  // Fallback match on event type
  return false;
}

// Map macro fields to corresponding EventType trigger names
function getEventTypeFromField(field: string): string {
  if (field.includes('policy_rate')) return 'interest_rate';
  if (field.includes('inflation_rate')) return 'inflation';
  if (field.includes('usd_vnd')) return 'exchange_rate';
  if (field.includes('gdp_growth')) return 'gdp';
  if (field.includes('market_sentiment')) return 'geopolitical';
  if (field.includes('vnindex')) return 'exchange_rate'; // Or custom
  return 'custom';
}

// Calculate the final impact magnitude based on WorldState variables and modifiers
export function calculateMagnitude(event: WorldEvent, state: WorldState, rule: CausalRule): number {
  let baseMultiplier = 1.0;

  // Apply severity mapping: Severity 1 = 0.5x, 3 = 1.0x, 5 = 2.0x
  const severityScale = [0.2, 0.5, 1.0, 1.5, 2.0];
  const severityMult = severityScale[event.severity - 1] ?? 1.0;
  baseMultiplier *= severityMult;

  // Apply custom modifiers in rule definition
  if (rule.magnitude_modifiers) {
    for (const modifier of rule.magnitude_modifiers) {
      if (modifier.if.includes('macro.inflation_rate > 5')) {
        if (state.macro.inflation_rate > 5.0) {
          baseMultiplier *= modifier.multiply ?? 1.0;
        }
      }
      if (modifier.if.includes("macro.market_sentiment == 'bull'")) {
        if (state.macro.market_sentiment === 'bull') {
          baseMultiplier *= modifier.multiply ?? 1.0;
        }
      }
    }
  }

  return baseMultiplier;
}

// Dynamically updates deep properties of an object using string paths
function setDeepProperty(obj: any, path: string, value: any) {
  const parts = path.split('.');
  let current = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (!current[parts[i]]) {
      current[parts[i]] = {};
    }
    current = current[parts[i]];
  }
  current[parts[parts.length - 1]] = value;
}

function getDeepProperty(obj: any, path: string): any {
  const parts = path.split('.');
  let current = obj;
  for (const part of parts) {
    if (current === undefined || current === null) return undefined;
    current = current[part];
  }
  return current;
}

// Execute effect changes onto a copy of the WorldState
export function applyEffect(effect: Effect, state: WorldState, magnitude: number, event: WorldEvent): WorldState {
  const newState = JSON.parse(JSON.stringify(state)) as WorldState;

  // Get parameters for formula parsing
  const rateChangeVal = event.severity * 0.25; // standard rate unit hike proxy
  const usdChangeVal = event.severity * 150;    // standard currency move proxy

  // Helper to parse dynamic formulas
  const evaluateValue = (formulaStr: string): number => {
    try {
      // Replace formula tokens with numeric values
      let expression = formulaStr
        .replace(/rate_increase/g, String(rateChangeVal))
        .replace(/rate_decrease/g, String(rateChangeVal))
        .replace(/usd_change/g, String(usdChangeVal))
        .replace(/oil_increase/g, String(event.severity * 4))
        .replace(/inflation/g, String(state.macro.inflation_rate));

      const changeVal = new Function(`return ${expression}`)();
      return typeof changeVal === 'number' && !isNaN(changeVal) ? changeVal : 0;
    } catch {
      return 1;
    }
  };

  const targetPath = effect.target;
  let currentVal = getDeepProperty(newState, targetPath);

  // If Target represents Player Business property but player hasn't unlocked a business, skip business-level impacts
  if (targetPath.startsWith('business.') && !newState.player.business) {
    return newState;
  }

  // Re-map targetPath in case it points to active business
  const realTargetPath = targetPath.startsWith('business.') 
    ? targetPath.replace('business.', 'player.business.') 
    : targetPath;

  currentVal = getDeepProperty(newState, realTargetPath);

  if (effect.change === 'INCREASE' || effect.change === 'DECREASE') {
    const isNum = typeof currentVal === 'number';
    let diff = 1;

    if (effect.formula) {
      diff = evaluateValue(effect.formula);
    } else if (effect.amount) {
      diff = effect.amount;
    } else {
      diff = magnitude * 2;
    }

    if (effect.change === 'DECREASE') {
      diff = -Math.abs(diff);
    } else {
      diff = Math.abs(diff);
    }

    if (isNum) {
      let finalVal = Number(currentVal) + diff;
      // Cap certain rates
      if (realTargetPath.includes('inflation_rate') || realTargetPath.includes('policy_rate') || realTargetPath.includes('gdp_growth')) {
        finalVal = Math.max(0.1, Math.min(25, finalVal));
      }
      setDeepProperty(newState, realTargetPath, Number(finalVal.toFixed(2)));
    }
  } else if (effect.change === 'SHIFT_TOWARD_BEAR') {
    newState.macro.market_sentiment = 'bear';
  } else if (effect.change === 'SHIFT_TOWARD_BULL') {
    newState.macro.market_sentiment = 'bull';
  } else if (effect.change === 'SHIFT_TO_OUTFLOW') {
    newState.macro.fdi_flow = 'outflow';
  } else if (effect.change === 'INFLOW') {
    newState.macro.fdi_flow = 'inflow';
  } else if (effect.change === 'DECREASE_PRESSURE') {
    let diff = 100;
    if (effect.formula) {
      diff = Math.abs(evaluateValue(effect.formula));
    }
    newState.macro.usd_vnd = Math.max(22000, newState.macro.usd_vnd - diff);
  } else if (effect.change === 'FLAG_BIAS') {
    // Flag mental bias detected!
    if (!newState.player.badges.includes('mental_bias_alert')) {
      newState.player.badges.push('mental_bias_alert');
    }
  } else if (effect.change === 'SET' && effect.formula) {
    const computedVal = evaluateValue(effect.formula);
    setDeepProperty(newState, realTargetPath, computedVal);
  }

  return newState;
}

// Causal cascade detector
export function detectCascade(newState: WorldState, oldState: WorldState): WorldEvent[] {
  const cascades: WorldEvent[] = [];

  // Cascade 1: If Stock Market falls more than 3% in a single iteration -> Fire Margin Call Cascade (CR_060)
  if (newState.macro.vnindex < oldState.macro.vnindex * 0.97) {
    cascades.push({
      id: `evt_cascade_margin_${Date.now()}`,
      type: 'geopolitical', // Map to general market shift trigger
      severity: 4,
      source: 'game_generated',
      description_vn: 'Áp lực giảm mạnh kích hoạt đợt giải chấp Margin tháo cống cổ phiếu rổ VN30!',
      started_at: new Date().toISOString(),
      duration_hours: 4,
      affected_sectors: ['banking', 'real_estate'],
      causal_rule_ids: ['CR_060'],
    });
  }

  // Cascade 2: Interest rates spike above 8% -> yield curve inversion alert (CR_053)
  if (newState.macro.policy_rate >= 8.0 && oldState.macro.policy_rate < 8.0) {
    cascades.push({
      id: `evt_cascade_recession_${Date.now()}`,
      type: 'interest_rate',
      severity: 5,
      source: 'game_generated',
      description_vn: 'Lãi suất điều hành đạt đỉnh cao mới gây ra hiện tượng đảo ngược đường cong lợi suất!',
      started_at: new Date().toISOString(),
      duration_hours: 24,
      affected_sectors: ['banking', 'consumer'],
      causal_rule_ids: ['CR_053'],
    });
  }

  // Cascade 3: If Inflation goes above 5% -> Fire CR_002 Consumer Contracted
  if (newState.macro.inflation_rate >= 5.0 && oldState.macro.inflation_rate < 5.0) {
    cascades.push({
      id: `evt_cascade_inflation_${Date.now()}`,
      type: 'inflation',
      severity: 3,
      source: 'game_generated',
      description_vn: 'Chỉ số giá tiêu dùng CPI vượt ngưỡng tâm lý 5%! Sức tiêu dùng của nền kinh tế co hẹp!',
      started_at: new Date().toISOString(),
      duration_hours: 48,
      affected_sectors: ['consumer', 'retail'],
      causal_rule_ids: ['CR_002'],
    });
  }

  return cascades;
}

// Master event propagation engine. Matches rules, computes magnitude, applies effects, cascades.
export async function propagateEvent(
  event: WorldEvent,
  state: WorldState,
  depth = 0
): Promise<{ newState: WorldState; triggeredRules: CausalRule[] }> {
  // Prevent infinite recursive stack overflows
  if (depth > 4) return { newState: state, triggeredRules: [] };

  const matchedRules: CausalRule[] = [];
  let workingState = JSON.parse(JSON.stringify(state)) as WorldState;

  // Step 1: Find all applicable Causal Rules
  const applicableRules = CAUSAL_RULES.filter(rule => {
    // If the event specifically targets this rule ID, run it
    if (event.causal_rule_ids && event.causal_rule_ids.includes(rule.id)) {
      return true;
    }
    // Else check general trigger condition matching
    return rule.trigger_conditions.some(cond => matchesEvent(event, cond, workingState));
  });

  // Step 2: Apply each rule
  for (const rule of applicableRules) {
    matchedRules.push(rule);
    const magnitude = calculateMagnitude(event, workingState, rule);

    // Apply each effect specified in the rule
    for (const effect of rule.effects) {
      workingState = applyEffect(effect, workingState, magnitude, event);
    }

    // Award knowledge card if player meets the requirements
    if (rule.knowledge_card_reward && !workingState.player.knowledge_unlocked.includes(rule.knowledge_card_reward)) {
      workingState.player.knowledge_unlocked.push(rule.knowledge_card_reward);
      workingState.player.xp += 100; // Award base XP for learning
      
      const newDecision = {
        id: `card_unlock_${rule.id}_${Date.now()}`,
        timestamp: new Date().toLocaleTimeString('vi-VN'),
        description: `Mở khóa thẻ tri thức: ${rule.name}`,
        xpAwarded: 100,
      };
      workingState.player.decisions_history.unshift(newDecision);
    }

    // Add to causal chain
    const causalEvent: CausalEvent = {
      id: `${rule.id}_${Date.now()}`,
      name: rule.name,
      timestamp: new Date().toLocaleTimeString('vi-VN'),
      description: `Sự kiện vĩ mô kích hoạt quy luật nhân quả: ${rule.name}`,
    };
    workingState.causal_chain.unshift(causalEvent);
  }

  // Step 3: Check for Cascades
  const cascadeEvents = detectCascade(workingState, state);
  for (const cascade of cascadeEvents) {
    // Add cascade event as an active event
    workingState.active_events.push(cascade);
    const result = await propagateEvent(cascade, workingState, depth + 1);
    workingState = result.newState;
    matchedRules.push(...result.triggeredRules);
  }

  return { newState: workingState, triggeredRules: matchedRules };
}
