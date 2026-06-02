import { create } from 'zustand';
import type { WorldState, WorldEvent, BusinessState, CausalRule } from '../types';
import { propagateEvent } from '../utils/causalEngine';
import { EventBus } from '../runtime/EventBus';

interface GameStore {
  state: WorldState;
  activeMentorRule: CausalRule | null;
  mentorFeedbackMessage: string | null;
  marketStocks: { symbol: string; name: string; price: number; history: number[] }[];
  
  // Actions
  triggerEvent: (event: WorldEvent) => Promise<CausalRule[]>;
  dismissMentor: () => void;
  buyStock: (symbol: string, qty: number) => { success: boolean; message: string };
  sellStock: (symbol: string, qty: number) => { success: boolean; message: string };
  startBusiness: (type: 'export_oriented' | 'import_oriented' | 'retail') => void;
  runBusinessCycle: () => void;
  addXP: (amount: number, reason: string) => void;
  tickMarketPrices: () => void;
  updateWorldState: (newState: WorldState) => void;
  resetGame: () => void;
}

const INITIAL_STOCKS = [
  { symbol: 'FPT', name: 'Công nghệ FPT', price: 125000, history: [122000, 123500, 121000, 124000, 125000] },
  { symbol: 'HPG', name: 'Tập đoàn Hòa Phát', price: 28000, history: [29200, 28800, 28500, 28200, 28000] },
  { symbol: 'VNM', name: 'Sữa Vinamilk', price: 68000, history: [69000, 68500, 68800, 68300, 68000] },
  { symbol: 'VJC', name: 'Vietjet Aviation', price: 95000, history: [102000, 100000, 98000, 96000, 95000] },
  { symbol: 'VHC', name: 'Thủy sản Vĩnh Hoàn', price: 72000, history: [68000, 69500, 70500, 71200, 72000] },
];

const getInitialState = (): WorldState => ({
  macro: {
    vnindex: 1250.4,
    vnindex_change_pct: 0.0,
    usd_vnd: 25450,
    gold_sjc: 81500000,
    inflation_rate: 3.2,
    policy_rate: 4.5,
    gdp_growth: 6.2,
    fdi_flow: 'neutral',
    market_sentiment: 'sideways',
    liquidity_condition: 'normal',
  },
  active_events: [
    {
      id: 'evt_init',
      type: 'gdp',
      severity: 2,
      source: 'api_real',
      description_vn: 'Kinh tế Việt Nam tiếp tục đà hồi phục ổn định sau công bố GDP Quý mới tăng 6.2%.',
      started_at: new Date().toISOString(),
      duration_hours: 48,
      affected_sectors: ['all'],
      causal_rule_ids: [],
    }
  ],
  player: {
    id: 'player_1',
    level: 0,
    xp: 0,
    cash_vnd: 100000000, // 100 million VND
    portfolio: [],
    knowledge_unlocked: ['KC_WELCOME'],
    badges: ['f0_newbie'],
    decisions_history: [
      {
        id: 'init_decision',
        timestamp: new Date().toLocaleTimeString('vi-VN'),
        description: 'Gia nhập Viet Market Arena. Nhận 100,000,000 VND ảo khởi nghiệp.',
        xpAwarded: 50,
      }
    ],
    consecutive_wins: 0,
    consecutive_losses: 0,
  },
  causal_chain: [],
});

export const useGameStore = create<GameStore>((set, get) => ({
  state: getInitialState(),
  activeMentorRule: null,
  mentorFeedbackMessage: null,
  marketStocks: INITIAL_STOCKS,

  triggerEvent: async (event: WorldEvent) => {
    const currentState = get().state;
    EventBus.emit(
      'world.event.triggered',
      { type: event.type, severity: event.severity, description: event.description_vn },
      'useGameStore',
    );
    const { newState, triggeredRules } = await propagateEvent(event, currentState);

    // Apply the VN-Index change to stocks
    const vnIndexRatio = newState.macro.vnindex / currentState.macro.vnindex;
    const updatedStocks = get().marketStocks.map(stock => {
      // Dynamic adjustments based on rule triggers
      let beta = 1.0;
      if (stock.symbol === 'VHC' && event.type === 'exchange_rate') {
        beta = 2.0; // VHC seafood exports wins high from dollar appreciation
      }
      if (stock.symbol === 'VJC' && event.type === 'oil_price') {
        beta = -2.5; // aviation loses heavily on oil spike
      }
      if (stock.symbol === 'HPG' && event.type === 'exchange_rate') {
        beta = -1.2; // HPG coal/iron imported input cost spikes
      }

      const rawMove = (vnIndexRatio - 1.0) * beta;
      const noise = (Math.random() - 0.5) * 0.01;
      const multiplier = 1.0 + rawMove + noise;
      const newPrice = Math.max(1000, Math.round(stock.price * multiplier));
      
      const newHistory = [...stock.history.slice(1), newPrice];

      return {
        ...stock,
        price: newPrice,
        history: newHistory,
      };
    });

    // Check portfolio stock valuation update
    const updatedPortfolio = newState.player.portfolio.map(item => {
      const stockRef = updatedStocks.find(s => s.symbol === item.symbol);
      if (stockRef) {
        const unrealizedLoss = ((item.avgBuyPrice - stockRef.price) / item.avgBuyPrice) * 100;
        return {
          ...item,
          currentPrice: stockRef.price,
          unrealized_loss_pct: unrealizedLoss > 0 ? parseFloat(unrealizedLoss.toFixed(1)) : 0,
        };
      }
      return item;
    });
    newState.player.portfolio = updatedPortfolio;

    // Check level up: Every 500 XP is 1 level
    const calculatedLevel = Math.min(4, Math.floor(newState.player.xp / 500)) as 0 | 1 | 2 | 3 | 4;
    if (calculatedLevel > newState.player.level) {
      newState.player.level = calculatedLevel;
      newState.player.badges.push(`level_${calculatedLevel}`);
      newState.player.decisions_history.unshift({
        id: `lvl_up_${Date.now()}`,
        timestamp: new Date().toLocaleTimeString('vi-VN'),
        description: `Thăng bậc lên Bậc ${calculatedLevel}! Mở khóa thêm game module nâng cao.`,
        xpAwarded: 200,
      });
    }

    // Dynamic AI Mentor Interventions
    let activeRule: CausalRule | null = null;
    let feedback: string | null = null;

    if (triggeredRules.length > 0) {
      // Prioritize cognitive bias lessons
      const biasRule = triggeredRules.find(r => r.group === 'TÂM LÝ HÀNH VI');
      activeRule = biasRule || triggeredRules[0];
      
      feedback = activeRule.effects[0]?.description || 'Sự thay đổi vĩ mô ảnh hưởng sâu sắc đến dòng vốn.';
      EventBus.emit(
        'mentor.teaching_moment',
        { title: activeRule.name, message: feedback, ruleId: activeRule.id },
        'useGameStore',
      );
    }

    // Check if player has gồng lỗ (Disposition Effect CR_056)
    const hasHeavyLoss = updatedPortfolio.some(item => (item.unrealized_loss_pct ?? 0) > 10);
    if (hasHeavyLoss && !newState.player.knowledge_unlocked.includes('KC_PROSPECT_THEORY_CORE')) {
      const biasRule = triggeredRules.find(r => r.id === 'CR_056');
      if (biasRule) {
        activeRule = biasRule;
        feedback = 'Cảnh báo: Bạn đang giữ một khoản đầu tư bị thua lỗ hơn 10%. Đây là biểu hiện của tâm lý sợ thua lỗ (Loss Aversion)!';
      }
    }

    set({
      state: newState,
      marketStocks: updatedStocks,
      activeMentorRule: activeRule,
      mentorFeedbackMessage: feedback,
    });
    EventBus.emit(
      'market.tick',
      { vnindex: newState.macro.vnindex, changePct: newState.macro.vnindex_change_pct },
      'useGameStore',
    );

    return triggeredRules;
  },

  dismissMentor: () => {
    set({ activeMentorRule: null, mentorFeedbackMessage: null });
  },

  buyStock: (symbol: string, qty: number) => {
    const { state, marketStocks } = get();
    const stock = marketStocks.find(s => s.symbol === symbol);
    if (!stock) {
      const message = 'Cổ phiếu không khả dụng.';
      EventBus.emit('trade.rejected', { side: 'BUY', symbol, qty, message }, 'useGameStore');
      return { success: false, message };
    }

    const totalCost = stock.price * qty;
    if (state.player.cash_vnd < totalCost) {
      const message = 'Số dư tiền mặt không đủ giao dịch.';
      EventBus.emit('trade.rejected', { side: 'BUY', symbol, qty, value: totalCost, message }, 'useGameStore');
      return { success: false, message };
    }

    const updatedPortfolio = [...state.player.portfolio];
    const existingIndex = updatedPortfolio.findIndex(item => item.symbol === symbol);

    if (existingIndex >= 0) {
      const existing = updatedPortfolio[existingIndex];
      const newQty = existing.quantity + qty;
      const newAvg = Math.round((existing.avgBuyPrice * existing.quantity + stock.price * qty) / newQty);
      updatedPortfolio[existingIndex] = {
        ...existing,
        quantity: newQty,
        avgBuyPrice: newAvg,
        currentPrice: stock.price,
      };
    } else {
      updatedPortfolio.push({
        id: `port_${symbol}_${Date.now()}`,
        name: stock.name,
        symbol: stock.symbol,
        type: 'stock',
        quantity: qty,
        avgBuyPrice: stock.price,
        currentPrice: stock.price,
        unrealized_loss_pct: 0,
      });
    }

    const updatedWins = state.player.consecutive_wins + 1;

    // Trigger Overconfidence Check
    let feedbackRule: CausalRule | null = null;
    let feedbackMsg: string | null = null;
    if (updatedWins >= 4 && !state.player.knowledge_unlocked.includes('KC_HOT_HAND_FALLACY')) {
      feedbackRule = {
        id: 'CR_057',
        name: 'Tự tin thái quá (Overconfidence)',
        source: 'Behavioral Economics — Thaler',
        group: 'TÂM LÝ HÀNH VI',
        player_level_required: 0,
        knowledge_card_reward: 'KC_HOT_HAND_FALLACY',
        trigger_conditions: [],
        effects: [],
        lesson_excerpt: 'Quy luật Hot Hand Fallacy: Bạn vừa có chuỗi thắng liên tiếp và tin rằng mình kiểm soát hoàn toàn thị trường. Hãy cẩn thận, đây là thời điểm nhà đầu tư dễ bỏ qua quản trị rủi ro nhất!',
        lesson_source_citation: 'Richard Thaler — Misbehaving: The Making of Behavioral Economics',
      };
      feedbackMsg = 'Mentor AI: Phát hiện hội chứng tự tin thái quá! Chuỗi thắng liên tục đang khiến bạn chấp nhận rủi ro đòn bẩy quá cao.';
    }

    const newState: WorldState = {
      ...state,
      player: {
        ...state.player,
        cash_vnd: state.player.cash_vnd - totalCost,
        portfolio: updatedPortfolio,
        consecutive_wins: updatedWins,
        decisions_history: [
          {
            id: `buy_${symbol}_${Date.now()}`,
            timestamp: new Date().toLocaleTimeString('vi-VN'),
            description: `Khớp lệnh MUA: ${qty} cổ phiếu ${symbol} tại mức giá ${stock.price.toLocaleString()} VND.`,
            xpAwarded: 20,
          },
          ...state.player.decisions_history,
        ],
        xp: state.player.xp + 20,
      }
    };

    set({ 
      state: newState,
      activeMentorRule: feedbackRule || get().activeMentorRule,
      mentorFeedbackMessage: feedbackMsg || get().mentorFeedbackMessage,
    });
    EventBus.emit(
      'trade.executed',
      { side: 'BUY', symbol, qty, price: stock.price, value: totalCost, cashAfter: newState.player.cash_vnd },
      'useGameStore',
    );
    if (feedbackRule && feedbackMsg) {
      EventBus.emit(
        'mentor.teaching_moment',
        { title: feedbackRule.name, message: feedbackMsg, ruleId: feedbackRule.id },
        'useGameStore',
      );
    }
    return { success: true, message: `Mua thành công ${qty} cổ phiếu ${symbol}!` };
  },

  sellStock: (symbol: string, qty: number) => {
    const { state, marketStocks } = get();
    const stock = marketStocks.find(s => s.symbol === symbol);
    if (!stock) {
      const message = 'Cổ phiếu không khả dụng.';
      EventBus.emit('trade.rejected', { side: 'SELL', symbol, qty, message }, 'useGameStore');
      return { success: false, message };
    }

    const updatedPortfolio = [...state.player.portfolio];
    const existingIndex = updatedPortfolio.findIndex(item => item.symbol === symbol);

    if (existingIndex < 0 || updatedPortfolio[existingIndex].quantity < qty) {
      const message = 'Số lượng cổ phiếu nắm giữ không đủ để bán.';
      EventBus.emit('trade.rejected', { side: 'SELL', symbol, qty, message }, 'useGameStore');
      return { success: false, message };
    }

    const existing = updatedPortfolio[existingIndex];
    const profit = (stock.price - existing.avgBuyPrice) * qty;

    if (existing.quantity === qty) {
      updatedPortfolio.splice(existingIndex, 1);
    } else {
      updatedPortfolio[existingIndex] = {
        ...existing,
        quantity: existing.quantity - qty,
      };
    }

    // Reset win count or lose count
    const wasProfit = profit > 0;
    const consecutiveWins = wasProfit ? state.player.consecutive_wins + 1 : 0;
    const consecutiveLosses = !wasProfit ? state.player.consecutive_losses + 1 : 0;

    const totalRevenue = stock.price * qty;
    const newState: WorldState = {
      ...state,
      player: {
        ...state.player,
        cash_vnd: state.player.cash_vnd + totalRevenue,
        portfolio: updatedPortfolio,
        consecutive_wins: consecutiveWins,
        consecutive_losses: consecutiveLosses,
        decisions_history: [
          {
            id: `sell_${symbol}_${Date.now()}`,
            timestamp: new Date().toLocaleTimeString('vi-VN'),
            description: `Khớp lệnh BÁN: ${qty} cổ phiếu ${symbol} thu về ${totalRevenue.toLocaleString()} VND. Kết quả: ${profit >= 0 ? 'Lãi' : 'Lỗ'} ${profit.toLocaleString()} VND.`,
            xpAwarded: 25,
          },
          ...state.player.decisions_history,
        ],
        xp: state.player.xp + 25,
      }
    };

    set({ state: newState });
    EventBus.emit(
      'trade.executed',
      { side: 'SELL', symbol, qty, price: stock.price, value: totalRevenue, profit, cashAfter: newState.player.cash_vnd },
      'useGameStore',
    );
    return { success: true, message: `Bán thành công ${qty} cổ phiếu ${symbol}!` };
  },

  startBusiness: (type: 'export_oriented' | 'import_oriented' | 'retail') => {
    const current = get().state;
    const business: BusinessState = {
      type,
      relies_on_imports: type === 'import_oriented',
      has_international_suppliers: type === 'import_oriented',
      export_revenue: type === 'export_oriented' ? 80000000 : 0,
      import_cost: type === 'import_oriented' ? 50000000 : 20000000,
      logistics_cost: 10000000,
      transport_cost: 5000000,
      brand_score: 80,
      revenue: 120000000,
      customer_churn: 2.5,
      customer_spending_index: 100,
      efficiency_score: 75,
      roe: 12.5,
      runway_months: 24,
      valuation: 500000000,
    };

    const newState: WorldState = {
      ...current,
      player: {
        ...current.player,
        business,
        decisions_history: [
          {
            id: `biz_start_${Date.now()}`,
            timestamp: new Date().toLocaleTimeString('vi-VN'),
            description: `Khởi lập doanh nghiệp: Mô hình ${type === 'export_oriented' ? 'Xuất khẩu' : type === 'import_oriented' ? 'Nhập khẩu' : 'Bán lẻ tiêu dùng'}.`,
            xpAwarded: 100,
          },
          ...current.player.decisions_history,
        ]
      }
    };

    set({ state: newState });
    EventBus.emit('analytics.signal', { type: 'business.started', businessType: type }, 'useGameStore');
  },

  runBusinessCycle: () => {
    const { state } = get();
    if (!state.player.business) return;

    const biz = { ...state.player.business };
    const macro = state.macro;

    // Macro-to-business effects dynamic calculation
    // Exchange Rate impact (CR_003)
    if (macro.usd_vnd > 25000) {
      if (biz.type === 'export_oriented') {
        biz.export_revenue = Math.round(80000000 * (1 + (macro.usd_vnd - 25000) / 10000));
      } else if (biz.type === 'import_oriented') {
        biz.import_cost = Math.round(50000000 * (1 + (macro.usd_vnd - 25000) / 8000));
      }
    }

    // Transport/Oil cost impact (CR_009)
    if (macro.inflation_rate > 4.0) {
      biz.transport_cost = Math.round(5000000 * (1 + (macro.inflation_rate - 3.2) / 5));
      biz.logistics_cost = Math.round(10000000 * (1 + (macro.inflation_rate - 3.2) / 4));
    }

    // Consumer demand index (CR_002)
    if (macro.inflation_rate > 5.0) {
      biz.customer_spending_index = Math.max(50, Math.round(100 - (macro.inflation_rate - 5.0) * 8));
    } else {
      biz.customer_spending_index = 100;
    }

    // Financial revenue and ROE updates
    const costs = biz.import_cost + biz.logistics_cost + biz.transport_cost;
    const finalRevenue = biz.type === 'export_oriented' ? biz.export_revenue * (biz.customer_spending_index / 100) : 120000000 * (biz.customer_spending_index / 100);
    const profit = finalRevenue - costs;

    biz.revenue = Math.round(finalRevenue);
    biz.roe = parseFloat(((profit / biz.valuation) * 100).toFixed(1));
    biz.valuation = Math.max(100000000, Math.round(biz.valuation + profit * 0.5));

    const updatedCash = state.player.cash_vnd + profit;

    const newState: WorldState = {
      ...state,
      player: {
        ...state.player,
        cash_vnd: updatedCash,
        business: biz,
        decisions_history: [
          {
            id: `biz_cycle_${Date.now()}`,
            timestamp: new Date().toLocaleTimeString('vi-VN'),
            description: `Chu kỳ kinh doanh hàng tháng kết thúc. Doanh thu: ${biz.revenue.toLocaleString()} VND, Lợi nhuận ròng: ${profit.toLocaleString()} VND.`,
            xpAwarded: 40,
          },
          ...state.player.decisions_history,
        ],
        xp: state.player.xp + 40,
      }
    };

    set({ state: newState });
    EventBus.emit('analytics.signal', { type: 'business.cycle', revenue: biz.revenue, profit }, 'useGameStore');
  },

  addXP: (amount: number, reason: string) => {
    const current = get().state;
    const newXP = current.player.xp + amount;
    
    // Check level up
    const calculatedLevel = Math.min(4, Math.floor(newXP / 500)) as 0 | 1 | 2 | 3 | 4;
    const hasLeveledUp = calculatedLevel > current.player.level;

    const updatedBadges = [...current.player.badges];
    if (hasLeveledUp) {
      updatedBadges.push(`level_${calculatedLevel}`);
    }

    const newState: WorldState = {
      ...current,
      player: {
        ...current.player,
        xp: newXP,
        level: calculatedLevel,
        badges: updatedBadges,
        decisions_history: [
          {
            id: `xp_award_${Date.now()}`,
            timestamp: new Date().toLocaleTimeString('vi-VN'),
            description: `${reason} (+${amount} XP).`,
            xpAwarded: amount,
          },
          ...(hasLeveledUp ? [{
            id: `lvl_up_${Date.now()}`,
            timestamp: new Date().toLocaleTimeString('vi-VN'),
            description: `Thăng bậc lên Bậc ${calculatedLevel}! Mở khóa thêm game module mới.`,
            xpAwarded: 100,
          }] : []),
          ...current.player.decisions_history,
        ]
      }
    };

    set({ state: newState });
    EventBus.emit('analytics.signal', { type: 'xp.awarded', amount, reason, totalXp: newXP }, 'useGameStore');
  },

  tickMarketPrices: () => {
    // Small simulated random tick to simulate real-time price changes
    const stocks = get().marketStocks;
    const currentVal = get().state.macro.vnindex;
    const randomMove = (Math.random() - 0.48) * 4; // slight positive bias
    const newVnIndex = parseFloat(Math.max(800, currentVal + randomMove).toFixed(1));
    const changePct = parseFloat(((newVnIndex - currentVal) / currentVal * 100).toFixed(2));

    const updatedStocks = stocks.map(stock => {
      const percentage = (Math.random() - 0.49) * 0.02; // -1% to +1%
      const newPrice = Math.max(1000, Math.round(stock.price * (1 + percentage)));
      return {
        ...stock,
        price: newPrice,
        history: [...stock.history.slice(1), newPrice],
      };
    });

    set(prev => ({
      state: {
        ...prev.state,
        macro: {
          ...prev.state.macro,
          vnindex: newVnIndex,
          vnindex_change_pct: changePct,
        }
      },
      marketStocks: updatedStocks,
    }));
    EventBus.emit('market.tick', { vnindex: newVnIndex, changePct, stocks: updatedStocks }, 'useGameStore');
  },

  updateWorldState: (newState: WorldState) => {
    /**
     * Called by WorldStateUpdater every 15 minutes
     * Updates the global world state with new macro conditions and cascaded effects
     */
    const currentState = get().state;
    
    // Sync market stock prices based on VNIndex movement ratio
    const vnIndexRatio = newState.macro.vnindex / currentState.macro.vnindex;
    const updatedStocks = get().marketStocks.map(stock => {
      const percentage = (vnIndexRatio - 1.0) * 0.8; // Stocks move 80% of index movement
      const newPrice = Math.max(1000, Math.round(stock.price * (1 + percentage)));
      return {
        ...stock,
        price: newPrice,
        history: [...stock.history.slice(1), newPrice],
      };
    });

    // Update player portfolio prices
    const updatedPortfolio = newState.player.portfolio.map(item => {
      const stockRef = updatedStocks.find(s => s.symbol === item.symbol);
      if (stockRef) {
        const unrealizedLoss = ((item.avgBuyPrice - stockRef.price) / item.avgBuyPrice) * 100;
        return {
          ...item,
          currentPrice: stockRef.price,
          unrealized_loss_pct: unrealizedLoss > 0 ? parseFloat(unrealizedLoss.toFixed(1)) : 0,
        };
      }
      return item;
    });
    newState.player.portfolio = updatedPortfolio;

    set({
      state: newState,
      marketStocks: updatedStocks,
    });
    EventBus.emit('market.tick', { vnindex: newState.macro.vnindex, stocks: updatedStocks }, 'useGameStore');
  },

  resetGame: () => {
    set({
      state: getInitialState(),
      activeMentorRule: null,
      mentorFeedbackMessage: null,
      marketStocks: INITIAL_STOCKS,
    });
    EventBus.emit('analytics.signal', { type: 'game.reset' }, 'useGameStore');
  }
}));
