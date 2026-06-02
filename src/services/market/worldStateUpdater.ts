import { useGameStore } from '../store/useGameStore';
import { propagateEvent, validateCascadeChain } from '../engine/eventPropagator';
import { getMarketDataService } from '../services/market/marketDataService';
import { fetchAllNewsFeeds } from '../services/market/newsParser';
import type { WorldState, WorldEvent } from '../types';

/**
 * WORLD STATE UPDATER
 * 
 * Runs every 15 minutes (or on demand) to:
 * 1. Fetch real market data (VNDirect API, etc)
 * 2. Parse news feeds for macro events
 * 3. Detect threshold breaches
 * 4. Fire causal rules via event propagation
 * 5. Cascade effects through world state
 * 6. Notify all active game listeners
 */

export class WorldStateUpdater {
  private updateInterval: number = 15 * 60 * 1000; // 15 minutes
  private intervalHandle: NodeJS.Timeout | null = null;
  private lastUpdateTime: Date | null = null;
  private updateHistory: Array<{ time: Date; eventsFired: number; rulesTriggered: number }> = [];

  constructor() {
    console.log('[WorldStateUpdater] Initialized. Will update every 15 minutes.');
  }

  /**
   * Start the automatic update cycle
   */
  public start(): void {
    if (this.intervalHandle) {
      console.warn('[WorldStateUpdater] Already running, skipping start()');
      return;
    }

    console.log('[WorldStateUpdater] Starting automatic update cycle...');

    // Run first update immediately
    this.runUpdate();

    // Then schedule recurring updates
    this.intervalHandle = setInterval(() => {
      this.runUpdate();
    }, this.updateInterval);
  }

  /**
   * Stop the automatic update cycle
   */
  public stop(): void {
    if (this.intervalHandle) {
      clearInterval(this.intervalHandle);
      this.intervalHandle = null;
      console.log('[WorldStateUpdater] Stopped.');
    }
  }

  /**
   * Manual trigger for update (can be called anytime, not just on interval)
   */
  public async runUpdate(): Promise<void> {
    try {
      console.log(`[WorldStateUpdater] Running update cycle at ${new Date().toISOString()}`);
      this.lastUpdateTime = new Date();

      const gameStore = useGameStore.getState();
      const currentState = gameStore.state;

      // Step 1: Fetch latest market data
      const marketData = await this.fetchMarketSnapshot();

      // Step 2: Update macro conditions
      const newState = this.updateMacroConditions(currentState, marketData);

      // Step 3: Detect events (news + threshold breaches)
      const events = await this.detectEvents(newState, marketData);

      // Step 4: Propagate each event through causal rules
      let updatedState = newState;
      let totalRulesTriggered = 0;

      for (const event of events) {
        console.log(`[WorldStateUpdater] Propagating event: ${event.id} (type: ${event.type})`);

        const result = await propagateEvent(event, updatedState);
        updatedState = result.newState;
        totalRulesTriggered += result.triggeredRules.length;

        // Log triggered rules
        for (const rule of result.triggeredRules) {
          console.log(`  → Rule ${rule.id} triggered`);
        }
      }

      // Step 5: Persist new state to Zustand store
      gameStore.updateWorldState(updatedState);

      // Step 6: Record in history for analytics
      this.updateHistory.push({
        time: new Date(),
        eventsFired: events.length,
        rulesTriggered: totalRulesTriggered,
      });

      // Keep history limited to last 100 updates
      if (this.updateHistory.length > 100) {
        this.updateHistory.shift();
      }

      console.log(
        `[WorldStateUpdater] Update complete. Events: ${events.length}, Rules: ${totalRulesTriggered}`
      );
    } catch (error) {
      console.error('[WorldStateUpdater] Error during update:', error);
    }
  }

  /**
   * Fetch current market data snapshot
   */
  private async fetchMarketSnapshot(): Promise<Record<string, number>> {
    const marketService = getMarketDataService();

    const snapshot: Record<string, number> = {};

    // Fetch key market indicators
    const vnindex = await marketService.getMarketData('VNINDEX');
    const gold = await marketService.getMarketData('SJC');
    const usdvnd = await marketService.getMarketData('USD'); // Mock, replace with real API

    if (vnindex) snapshot['vnindex'] = vnindex.price;
    if (gold) snapshot['gold'] = gold.price;
    if (usdvnd) snapshot['usdvnd'] = usdvnd.price;

    // Fetch major stocks
    const stocks = ['FPT', 'HPG', 'VNM', 'VJC', 'VHC'];
    for (const ticker of stocks) {
      const data = await marketService.getMarketData(ticker);
      if (data) snapshot[ticker] = data.price;
    }

    return snapshot;
  }

  /**
   * Update macro state based on latest market data
   */
  private updateMacroConditions(
    state: WorldState,
    marketData: Record<string, number>
  ): WorldState {
    const newState = structuredClone(state);

    // Update macro indicators from market data
    if (marketData['vnindex']) {
      const oldVNIndex = newState.macro.vnindex;
      newState.macro.vnindex = marketData['vnindex'];
      newState.macro.vnindex_change_pct = ((newState.macro.vnindex - oldVNIndex) / oldVNIndex) * 100;
    }

    if (marketData['usdvnd']) {
      const oldUSD = newState.macro.usd_vnd;
      newState.macro.usd_vnd = marketData['usdvnd'];
    }

    if (marketData['gold']) {
      newState.macro.gold_sjc = marketData['gold'];
    }

    // Simulate other macro changes (would be fetched from real APIs in production)
    // For MVP, add small random fluctuations to demonstrate system
    if (Math.random() < 0.3) {
      // 30% chance to slightly adjust inflation (simulating economic change)
      const inflationChange = (Math.random() - 0.5) * 0.5; // ±0.25% change
      newState.macro.inflation_rate = Math.max(0, newState.macro.inflation_rate + inflationChange);
    }

    return newState;
  }

  /**
   * Detect events from:
   * 1. News RSS feeds (parsed through 3-layer filter)
   * 2. Threshold breaches in market data
   */
  private async detectEvents(state: WorldState, marketData: Record<string, number>): Promise<WorldEvent[]> {
    const events: WorldEvent[] = [];

    // Event 1: Detect threshold breaches in macro data
    const thresholdEvents = this.detectThresholdBreaches(state, marketData);
    events.push(...thresholdEvents);

    // Event 2: Parse news feeds for macro events
    try {
      const newsEvents = await fetchAllNewsFeeds();

      for (const newsEvent of newsEvents) {
        const worldEvent: WorldEvent = {
          id: `news_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
          type: newsEvent.eventType,
          severity: newsEvent.severity,
          source: 'api_real',
          description_vn: newsEvent.headline,
          started_at: new Date(),
          duration_hours: 24,
          affected_sectors: newsEvent.affectedSectors,
          causal_rule_ids: newsEvent.triggerRuleIds,
        };

        events.push(worldEvent);
      }
    } catch (error) {
      console.error('[WorldStateUpdater] Error fetching news feeds:', error);
    }

    return events;
  }

  /**
   * Detect events when macro indicators breach predefined thresholds
   */
  private detectThresholdBreaches(state: WorldState, marketData: Record<string, number>): WorldEvent[] {
    const events: WorldEvent[] = [];

    // Threshold 1: VNIndex moves > 1% → Market Move event
    if (Math.abs(state.macro.vnindex_change_pct) > 1) {
      const severity = Math.abs(state.macro.vnindex_change_pct) > 3 ? 4 : 2;

      events.push({
        id: `market_move_${Date.now()}`,
        type: 'market_move',
        severity: severity as 1 | 2 | 3 | 4 | 5,
        source: 'threshold_breach',
        description_vn: `VN-Index thay đổi ${state.macro.vnindex_change_pct.toFixed(2)}%`,
        started_at: new Date(),
        duration_hours: 1,
        affected_sectors: [],
        causal_rule_ids: ['CR_055', 'CR_058'],
      });
    }

    // Threshold 2: USD/VND changes > 500 → Exchange Rate Move
    if (Math.abs((marketData['usdvnd'] || 0) - state.macro.usd_vnd) > 500) {
      events.push({
        id: `exchange_move_${Date.now()}`,
        type: 'exchange_rate',
        severity: 3,
        source: 'threshold_breach',
        description_vn: `Tỷ giá USD/VND thay đổi >500 đồng`,
        started_at: new Date(),
        duration_hours: 4,
        affected_sectors: [],
        causal_rule_ids: ['CR_003', 'CR_008'],
      });
    }

    // Threshold 3: Inflation > 5% → High Inflation Alert
    if (state.macro.inflation_rate > 5.0) {
      events.push({
        id: `inflation_alert_${Date.now()}`,
        type: 'inflation',
        severity: 3,
        source: 'threshold_breach',
        description_vn: `Lạm phát vượt 5% (${state.macro.inflation_rate.toFixed(2)}%)`,
        started_at: new Date(),
        duration_hours: 24,
        affected_sectors: ['consumer', 'retail'],
        causal_rule_ids: ['CR_002', 'CR_009'],
      });
    }

    // Threshold 4: Policy rate changes > 0.25% → Rate Change Event
    // (In real system, would track actual policy rate from NHNN)
    if (Math.random() < 0.05) {
      // Simulate occasional NHNN announcements (5% chance)
      events.push({
        id: `policy_rate_${Date.now()}`,
        type: 'interest_rate',
        severity: 4,
        source: 'policy_announcement',
        description_vn: 'Ngân hàng Nhà nước công bố quyết định chính sách tiền tệ mới',
        started_at: new Date(),
        duration_hours: 72,
        affected_sectors: [],
        causal_rule_ids: ['CR_001', 'CR_006'],
      });
    }

    return events;
  }

  /**
   * Get update history for analytics/debugging
   */
  public getHistory(): Array<{ time: Date; eventsFired: number; rulesTriggered: number }> {
    return [...this.updateHistory];
  }

  /**
   * Get last update timestamp
   */
  public getLastUpdateTime(): Date | null {
    return this.lastUpdateTime;
  }

  /**
   * Check if updater is currently running
   */
  public isRunning(): boolean {
    return this.intervalHandle !== null;
  }
}

// Singleton instance
let updater: WorldStateUpdater;

export function getWorldStateUpdater(): WorldStateUpdater {
  if (!updater) {
    updater = new WorldStateUpdater();
  }
  return updater;
}

// Auto-start updater when module loads
if (typeof window !== 'undefined') {
  // Only in browser environment
  getWorldStateUpdater().start();
}
