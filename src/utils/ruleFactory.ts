/**
 * RULE FACTORY
 * 
 * Parametrized rule generation system for rapid deployment of 190+ causal rules.
 * Instead of hand-coding each rule, define rules as JSON and auto-generate them.
 */

import { CausalRule, WorldEvent } from '../types/index';

/**
 * Rule template configuration
 * Defines the structure for all rule parameters
 */
export interface RuleTemplate {
  id: string; // CR_XXX
  name: string;
  group: 'microstructure' | 'behavior' | 'macro' | 'policy' | 'advanced';
  
  // Trigger configuration
  trigger: {
    type: 'event' | 'metric_threshold' | 'decision' | 'outcome';
    condition: string; // e.g., "inflation > 5%", "player_loss > 20%"
    probability?: number; // 0-1, default 1 (always fire)
  };
  
  // Impact configuration
  impact: {
    metric: string; // e.g., 'gdp', 'portfolio_value', 'business_valuation'
    direction: 'increase' | 'decrease' | 'volatile';
    magnitude: number; // percentage impact
    duration: number; // ticks/months
  };
  
  // Knowledge Card reference
  knowledgeCard?: string; // KC_XXX that unlocks with this rule
  
  // Messaging
  message_template: string;
  message_template_vn: string;
}

/**
 * Factory function to create a CausalRule from a template
 */
export const createRuleFromTemplate = (template: RuleTemplate): CausalRule => {
  const rule: CausalRule = {
    id: template.id,
    name: template.name,
    group: template.group,
    is_active: true,
    trigger_type: template.trigger.type,
    trigger_condition: template.trigger.condition,
    trigger_probability: template.trigger.probability || 1.0,
    
    impact_metric: template.impact.metric,
    impact_direction: template.impact.direction,
    impact_magnitude: template.impact.magnitude,
    impact_duration: template.impact.duration,
    
    knowledge_card_reward: template.knowledgeCard || null,
    
    message: template.message_template,
    message_vn: template.message_template_vn,
    
    created_at: new Date(),
    last_triggered_at: null,
    trigger_count: 0,
    lesson_excerpt: '',
    lesson_source_citation: '',
  };

  return rule;
};

/**
 * Factory function to evaluate if a rule should trigger based on condition
 */
export const evaluateRuleCondition = (
  condition: string,
  worldState: any
): boolean => {
  try {
    // Simple evaluator for common conditions
    // In production, this could be a more sophisticated expression parser

    // Metric > threshold
    if (condition.includes('>')) {
      const [metric, threshold] = condition.split('>').map((s) => s.trim());
      const value = getMetricValue(metric, worldState);
      return value > parseFloat(threshold);
    }

    // Metric < threshold
    if (condition.includes('<')) {
      const [metric, threshold] = condition.split('<').map((s) => s.trim());
      const value = getMetricValue(metric, worldState);
      return value < parseFloat(threshold);
    }

    // Metric == value
    if (condition.includes('==')) {
      const [metric, value] = condition.split('==').map((s) => s.trim());
      return getMetricValue(metric, worldState) === value;
    }

    return false;
  } catch (error) {
    console.error(`Error evaluating rule condition: ${condition}`, error);
    return false;
  }
};

/**
 * Helper to extract metric value from world state
 */
const getMetricValue = (metric: string, worldState: any): any => {
  const parts = metric.split('.');
  let value = worldState;

  for (const part of parts) {
    if (value && typeof value === 'object') {
      value = value[part];
    } else {
      return null;
    }
  }

  return value;
};

/**
 * Create a WorldEvent from rule trigger
 */
export const createEventFromRule = (rule: CausalRule, magnitude: number = 1): WorldEvent => {
  const eventId = `EVT_${rule.id}_${Date.now()}`;
  
  return {
    id: eventId,
    rule_id: rule.id,
    description: rule.message,
    description_vn: rule.message_vn,
    severity: calculateSeverity(rule.impact_magnitude * magnitude),
    impact_metric: rule.impact_metric,
    impact_direction: rule.impact_direction,
    impact_magnitude: rule.impact_magnitude * magnitude,
    triggered_at: new Date(),
    affected_game_types: getAllGameTypes(rule.group),
  };
};

/**
 * Calculate event severity (1-5 scale)
 */
const calculateSeverity = (magnitude: number): number => {
  if (Math.abs(magnitude) < 1) return 1;
  if (Math.abs(magnitude) < 3) return 2;
  if (Math.abs(magnitude) < 6) return 3;
  if (Math.abs(magnitude) < 10) return 4;
  return 5;
};

/**
 * Determine which games are affected by rule group
 */
const getAllGameTypes = (group: string): string[] => {
  const mapping: Record<string, string[]> = {
    microstructure: ['phien_cho', 'hose'],
    behavior: ['all'],
    macro: ['parliament', 'all'],
    policy: ['parliament', 'all'],
    advanced: ['all'],
  };

  return mapping[group] || ['all'];
};

/**
 * Batch create rules from templates
 */
export const createRulesFromTemplates = (
  templates: RuleTemplate[]
): CausalRule[] => {
  return templates.map((template) => createRuleFromTemplate(template));
};

/**
 * Helper to generate rule message from template
 */
export const interpolateMessage = (
  template: string,
  context: Record<string, any>
): string => {
  let message = template;

  for (const [key, value] of Object.entries(context)) {
    message = message.replace(`{{${key}}}`, String(value));
  }

  return message;
};

/**
 * Batch rule deployment with logging
 */
export const deployRules = (rules: CausalRule[]): DeploymentReport => {
  const report: DeploymentReport = {
    total_rules: rules.length,
    successfully_deployed: 0,
    failed: [],
    by_group: {},
    timestamp: new Date(),
  };

  for (const rule of rules) {
    try {
      // In real implementation, would save to database
      if (!report.by_group[rule.group]) {
        report.by_group[rule.group] = 0;
      }
      report.by_group[rule.group]++;
      report.successfully_deployed++;

      console.log(`✅ Deployed rule: ${rule.id} (${rule.name})`);
    } catch (error) {
      report.failed.push({
        rule_id: rule.id,
        error: String(error),
      });
      console.error(`❌ Failed to deploy rule: ${rule.id}`, error);
    }
  }

  return report;
};

export interface DeploymentReport {
  total_rules: number;
  successfully_deployed: number;
  failed: Array<{ rule_id: string; error: string }>;
  by_group: Record<string, number>;
  timestamp: Date;
}

/**
 * Rule validation
 */
export const validateRuleTemplate = (template: RuleTemplate): ValidationResult => {
  const errors: string[] = [];

  if (!template.id || !template.id.match(/^CR_\d{3}$/)) {
    errors.push(`Invalid rule ID format: ${template.id}`);
  }

  if (!template.name) {
    errors.push('Rule name is required');
  }

  if (!template.impact.metric) {
    errors.push('Impact metric is required');
  }

  if (template.trigger.probability && (template.trigger.probability < 0 || template.trigger.probability > 1)) {
    errors.push('Trigger probability must be between 0 and 1');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}
