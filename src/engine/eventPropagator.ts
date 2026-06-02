import type { WorldState, WorldEvent, CausalRule } from '../types';
import { CAUSAL_RULES } from './causalRules';

/**
 * CORE CAUSAL ENGINE
 * 
 * Propagates a world event through the causal rules system.
 * Includes circular reference detection and depth limiting to prevent infinite loops.
 * 
 * CRITICAL: Set depth limit to 5 max. If deeper cascades are needed, rearchitect rules to avoid loops.
 */

interface PropagationContext {
  visitedRules: Set<string>;
  depth: number;
  maxDepth: number;
  triggerChain: string[]; // Track cascade path for debugging
}

const DEFAULT_MAX_DEPTH = 5; // Hard limit on cascade depth

/**
 * Main propagation function - entry point
 */
export async function propagateEvent(
  event: WorldEvent,
  state: WorldState
): Promise<{ newState: WorldState; triggeredRules: CausalRule[] }> {
  const context: PropagationContext = {
    visitedRules: new Set(),
    depth: 0,
    maxDepth: DEFAULT_MAX_DEPTH,
    triggerChain: [event.id],
  };

  const triggeredRules: CausalRule[] = [];
  let newState = structuredClone(state);

  // Propagate recursively
  const result = await propagateRecursive(event, newState, context, triggeredRules);
  newState = result;

  return { newState, triggeredRules };
}

/**
 * Recursive propagation with cascade detection
 */
async function propagateRecursive(
  event: WorldEvent,
  state: WorldState,
  context: PropagationContext,
  triggeredRules: CausalRule[]
): Promise<WorldState> {
  // DEPTH LIMIT: Hard stop at max depth
  if (context.depth >= context.maxDepth) {
    console.warn(
      `[CausalEngine] Cascade depth limit reached at ${context.maxDepth}. ` +
      `Chain: ${context.triggerChain.join(' -> ')}`
    );
    return state;
  }

  // Find all applicable rules for this event
  const applicableRules = findApplicableRules(event, state).filter(
    (rule) => !context.visitedRules.has(rule.id)
  );

  if (applicableRules.length === 0) {
    // No more rules to trigger - cascade ends
    return state;
  }

  let updatedState = state;

  // Apply each rule and mark as visited
  for (const rule of applicableRules) {
    context.visitedRules.add(rule.id);
    triggeredRules.push(rule);

    // Calculate effect magnitude based on current world state
    const magnitude = calculateMagnitude(event, updatedState, rule);

    // Apply rule effects to state
    updatedState = applyRuleEffects(rule, updatedState, magnitude);

    console.log(
      `[Rule ${rule.id}] Applied (magnitude: ${magnitude.toFixed(2)}, depth: ${context.depth})`
    );
  }

  // CIRCULAR REFERENCE DETECTION: Check if new state changes trigger any rules we've already seen
  const cascadeEvents = detectCascadeEvents(updatedState, state, applicableRules);

  for (const cascadeEvent of cascadeEvents) {
    context.depth++;
    context.triggerChain.push(cascadeEvent.id);

    updatedState = await propagateRecursive(
      cascadeEvent,
      updatedState,
      context,
      triggeredRules
    );

    context.depth--;
  }

  return updatedState;
}

/**
 * Find all causal rules that match the current event
 */
function findApplicableRules(event: WorldEvent, state: WorldState): CausalRule[] {
  return CAUSAL_RULES.filter((rule) => {
    // Check if player level is sufficient
    if (state.player.level < rule.player_level_required) {
      return false;
    }

    // Check if rule triggers match event
    return rule.trigger_conditions.some((condition) => matchesEventCondition(event, condition, state));
  });
}

/**
 * Check if an event matches a rule condition
 */
function matchesEventCondition(
  event: WorldEvent,
  condition: any,
  state: WorldState
): boolean {
  const { field, operator, threshold } = condition;

  // Extract current value from state
  const currentValue = getStateValue(state, field);
  if (currentValue === null) return false;

  switch (operator) {
    case 'INCREASE':
      // For macro fields, check if recent change exceeds threshold
      return (event.severity >= 2 || event.type === field);
    case 'DECREASE':
      return event.severity >= 2;
    case 'GREATER_THAN':
      return currentValue > threshold;
    case 'LESS_THAN':
      return currentValue < threshold;
    case 'EQUALS':
      return currentValue === threshold;
    case 'SPIKE':
      return event.severity >= 4; // Only high-severity events qualify as "spikes"
    default:
      return false;
  }
}

/**
 * Navigate state object using dot notation (e.g., "macro.vnindex")
 */
function getStateValue(state: WorldState, fieldPath: string): any {
  const parts = fieldPath.split('.');
  let current: any = state;

  for (const part of parts) {
    if (current === null || current === undefined) return null;
    current = current[part];
  }

  return current;
}

/**
 * Calculate magnitude of a rule's effects based on world state context
 */
function calculateMagnitude(event: WorldEvent, state: WorldState, rule: CausalRule): number {
  let baseMagnitude = event.severity / 5; // 0-1 scale

  // Apply modifiers based on world state context
  if (rule.magnitude_modifiers && rule.magnitude_modifiers.length > 0) {
    for (const modifier of rule.magnitude_modifiers) {
      if (evaluateCondition(modifier.if, state)) {
        baseMagnitude *= modifier.multiply;
      }
    }
  }

  // Clamp between 0 and 1
  return Math.max(0, Math.min(1, baseMagnitude));
}

/**
 * Helper to evaluate modifier conditions
 */
function evaluateCondition(condition: string, state: WorldState): boolean {
  // Simple condition parser for common patterns
  if (condition.includes('inflation_rate > 5%')) {
    return state.macro.inflation_rate > 5;
  }
  if (condition.includes('market_sentiment == "bull"')) {
    return state.macro.market_sentiment === 'bull';
  }
  if (condition.includes('has_moat == true')) {
    return state.player.business?.has_moat === true;
  }
  // Add more conditions as needed
  return false;
}

/**
 * Apply a rule's effects to the world state
 */
function applyRuleEffects(rule: CausalRule, state: WorldState, magnitude: number): WorldState {
  let updated = structuredClone(state);

  for (const effect of rule.effects) {
    updated = applyEffect(effect, updated, magnitude);
  }

  return updated;
}

/**
 * Apply a single effect to state
 */
function applyEffect(effect: any, state: WorldState, magnitude: number): WorldState {
  const { target, change, formula } = effect;

  // Parse target path (e.g., "macro.vnindex")
  const parts = target.split('.');
  let current: any = state;
  const path = [...parts];

  // Navigate to parent
  for (let i = 0; i < path.length - 1; i++) {
    current = current[path[i]];
  }

  const finalKey = path[path.length - 1];

  // Apply the change
  if (change === 'INCREASE' || change === 'DECREASE') {
    const oldValue = current[finalKey];
    let delta = 0;

    if (formula) {
      // Simple formula evaluation (e.g., "+(rate_increase * 1.5)")
      // This is a placeholder - real implementation would parse complex formulas
      delta = evaluateFormula(formula, magnitude);
    }

    current[finalKey] = oldValue + delta;
  } else if (change === 'SHIFT_TOWARD_BEAR') {
    current[finalKey] = 'bear';
  } else if (change === 'SHIFT_TOWARD_BULL') {
    current[finalKey] = 'bull';
  }

  return state;
}

/**
 * Simple formula evaluator
 */
function evaluateFormula(formula: string, magnitude: number): number {
  // Placeholder for formula evaluation
  // Example: "+(rate_increase / 1) * 3" becomes "3 * magnitude"
  try {
    // Very basic: extract numeric values and apply magnitude
    const match = formula.match(/-?[\d.]+/g);
    if (match && match.length > 0) {
      return parseFloat(match[match.length - 1]) * magnitude;
    }
  } catch {
    console.warn(`Failed to evaluate formula: ${formula}`);
  }

  return 0;
}

/**
 * Detect cascade events from state changes
 * Returns new events that should trigger another round of rule evaluation
 */
function detectCascadeEvents(
  newState: WorldState,
  oldState: WorldState,
  applicableRules: CausalRule[]
): WorldEvent[] {
  const cascadeEvents: WorldEvent[] = [];

  // Check each applicable rule for cascade chains
  for (const rule of applicableRules) {
    if (rule.cascade_rules && rule.cascade_rules.length > 0) {
      // These rules can cascade to others - create synthetic events
      for (const cascadeRuleId of rule.cascade_rules) {
        cascadeEvents.push({
          id: `cascade_${rule.id}_to_${cascadeRuleId}`,
          type: 'cascade',
          severity: 2,
          source: 'rule_cascade',
          description_vn: `Cascade from rule ${rule.id}`,
          started_at: new Date(),
          duration_hours: 1,
          affected_sectors: [],
          causal_rule_ids: [cascadeRuleId],
        });
      }
    }
  }

  return cascadeEvents;
}

/**
 * Validate cascade chain before execution
 * Returns true if safe to execute, false if circular reference detected
 */
export function validateCascadeChain(rules: CausalRule[]): { valid: boolean; error?: string } {
  const ruleMap = new Map<string, CausalRule>(rules.map((r) => [r.id, r]));
  const visited = new Set<string>();
  const recursionStack = new Set<string>();

  function hasCycle(ruleId: string): boolean {
    if (recursionStack.has(ruleId)) return true;
    if (visited.has(ruleId)) return false;

    visited.add(ruleId);
    recursionStack.add(ruleId);

    const rule = ruleMap.get(ruleId);
    if (rule?.cascade_rules) {
      for (const cascadeId of rule.cascade_rules) {
        if (hasCycle(cascadeId)) return true;
      }
    }

    recursionStack.delete(ruleId);
    return false;
  }

  // Check all rules for cycles
  for (const rule of rules) {
    if (hasCycle(rule.id)) {
      return {
        valid: false,
        error: `Circular cascade detected involving rule ${rule.id}`,
      };
    }
  }

  return { valid: true };
}
