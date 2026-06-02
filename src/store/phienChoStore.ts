import { create } from 'zustand';

/**
 * PHIÊN CHỢ GAME STORE
 * 
 * 5-day market simulation game:
 * - Day 1-5: Play a trader in a boom/bust market
 * - 3 decisions per day (buy, sell, or hold)
 * - Market reacts to world state events
 * - Win condition: Maximize profit by Day 5
 */

export interface PhienChoGame {
  gameId: string;
  startDate: Date;
  currentDay: number; // 1-5
  currentPrice: number;
  priceHistory: number[];
  cash: number;
  portfolio: number; // shares held
  avgBuyPrice: number;
  totalProfit: number;
  decisions: Array<{
    day: number;
    action: 'buy' | 'sell' | 'hold';
    price: number;
    volume?: number;
    profit?: number;
  }>;
  eventLog: Array<{
    day: number;
    description: string;
    priceImpact: number;
  }>;
  gameStatus: 'active' | 'completed' | 'abandoned';
  finalScore: number;
  finalXP: number;
}

interface PhienChoStore {
  game: PhienChoGame | null;
  
  // Actions
  startGame: () => PhienChoGame;
  makeDecision: (action: 'buy' | 'sell' | 'hold', volume?: number) => { success: boolean; message: string };
  advanceDay: () => void;
  logEvent: (description: string, priceImpact: number) => void;
  endGame: () => { score: number; xp: number };
  abandonGame: () => void;
  resetGame: () => void;
}

const INITIAL_PRICE = 100;
const DAYS_PER_GAME = 5;
const STARTING_CASH = 10000000; // 10 million VND

export const usePhienChoStore = create<PhienChoStore>((set, get) => ({
  game: null,

  startGame: () => {
    const newGame: PhienChoGame = {
      gameId: `phien_${Date.now()}`,
      startDate: new Date(),
      currentDay: 1,
      currentPrice: INITIAL_PRICE,
      priceHistory: [INITIAL_PRICE],
      cash: STARTING_CASH,
      portfolio: 0,
      avgBuyPrice: 0,
      totalProfit: 0,
      decisions: [],
      eventLog: [],
      gameStatus: 'active',
      finalScore: 0,
      finalXP: 0,
    };

    set({ game: newGame });
    console.log('[PhienChoStore] Game started');
    return newGame;
  },

  makeDecision: (action: 'buy' | 'sell' | 'hold', volume = 0) => {
    const game = get().game;
    if (!game || game.gameStatus !== 'active') {
      return { success: false, message: 'Game không hoạt động.' };
    }

    const updatedGame = { ...game };
    const currentPrice = game.currentPrice;

    if (action === 'buy') {
      const totalCost = currentPrice * volume;
      if (game.cash < totalCost) {
        return { success: false, message: 'Tiền mặt không đủ để mua.' };
      }

      // Update portfolio with new average buy price
      const newTotalValue = game.avgBuyPrice * game.portfolio + currentPrice * volume;
      const newTotal = game.portfolio + volume;
      const newAvgPrice = newTotalValue / newTotal;

      updatedGame.cash -= totalCost;
      updatedGame.portfolio = newTotal;
      updatedGame.avgBuyPrice = newAvgPrice;

      updatedGame.decisions.push({
        day: game.currentDay,
        action: 'buy',
        price: currentPrice,
        volume,
      });

      set({ game: updatedGame });
      return { success: true, message: `Mua ${volume} cổ phiếu tại ${currentPrice.toLocaleString()} VND.` };
    }

    if (action === 'sell') {
      if (game.portfolio < volume) {
        return { success: false, message: 'Cổ phiếu nắm giữ không đủ để bán.' };
      }

      const revenue = currentPrice * volume;
      const profit = (currentPrice - game.avgBuyPrice) * volume;

      updatedGame.cash += revenue;
      updatedGame.portfolio -= volume;
      updatedGame.totalProfit += profit;

      // Reset avg buy price if portfolio is empty
      if (updatedGame.portfolio === 0) {
        updatedGame.avgBuyPrice = 0;
      }

      updatedGame.decisions.push({
        day: game.currentDay,
        action: 'sell',
        price: currentPrice,
        volume,
        profit,
      });

      set({ game: updatedGame });
      return { success: true, message: `Bán ${volume} cổ phiếu thu về ${revenue.toLocaleString()} VND. Lãi/Lỗ: ${profit.toLocaleString()} VND.` };
    }

    if (action === 'hold') {
      updatedGame.decisions.push({
        day: game.currentDay,
        action: 'hold',
        price: currentPrice,
      });

      set({ game: updatedGame });
      return { success: true, message: `Giữ vị thế tại mức ${currentPrice.toLocaleString()} VND.` };
    }

    return { success: false, message: 'Hành động không hợp lệ.' };
  },

  advanceDay: () => {
    const game = get().game;
    if (!game) return;

    const updatedGame = { ...game };

    if (updatedGame.currentDay >= DAYS_PER_GAME) {
      // Game complete
      updatedGame.gameStatus = 'completed';
      get().endGame();
      return;
    }

    updatedGame.currentDay++;

    // Simulate price movement
    // Day pattern: volatile early, stabilize late
    const volatility = (6 - updatedGame.currentDay) * 0.05; // Higher volatility early
    const randomMove = (Math.random() - 0.5) * volatility * updatedGame.currentPrice;
    const newPrice = Math.max(10, updatedGame.currentPrice + randomMove);

    updatedGame.currentPrice = parseFloat(newPrice.toFixed(2));
    updatedGame.priceHistory.push(updatedGame.currentPrice);

    set({ game: updatedGame });
  },

  logEvent: (description: string, priceImpact: number) => {
    const game = get().game;
    if (!game) return;

    const updatedGame = { ...game };
    updatedGame.eventLog.push({
      day: game.currentDay,
      description,
      priceImpact,
    });

    // Apply price impact
    updatedGame.currentPrice = Math.max(10, updatedGame.currentPrice * (1 + priceImpact / 100));

    set({ game: updatedGame });
  },

  endGame: () => {
    const game = get().game;
    if (!game) return { score: 0, xp: 0 };

    // Calculate final score
    const portfolioValue = game.portfolio * game.currentPrice;
    const totalValue = game.cash + portfolioValue;
    const returnPct = ((totalValue - STARTING_CASH) / STARTING_CASH) * 100;

    // Base score on return %
    const score = Math.max(0, Math.round(returnPct * 100)); // 1% return = 100 points
    const xp = Math.min(500, Math.round(Math.abs(returnPct) * 10)); // Cap at 500 XP

    const updatedGame = { ...game };
    updatedGame.finalScore = score;
    updatedGame.finalXP = xp;
    updatedGame.gameStatus = 'completed';

    console.log(`[PhienChoStore] Game complete. Score: ${score}, XP: ${xp}`);

    set({ game: updatedGame });
    return { score, xp };
  },

  abandonGame: () => {
    const game = get().game;
    if (game) {
      const updatedGame = { ...game };
      updatedGame.gameStatus = 'abandoned';
      set({ game: updatedGame });
    }
  },

  resetGame: () => {
    set({ game: null });
  },
}));
