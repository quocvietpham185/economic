import { create } from 'zustand';

/**
 * PORTFOLIO STORE
 * 
 * Persistent stock trading portfolio across all games.
 * Tracks:
 * - Holdings of individual stocks
 * - Buy/sell orders and execution
 * - P&L calculation
 * - Portfolio performance metrics
 */

export interface PortfolioPosition {
  symbol: string;
  name: string;
  quantity: number;
  avgBuyPrice: number;
  currentPrice: number;
  totalCost: number; // quantity * avgBuyPrice
  totalValue: number; // quantity * currentPrice
  unrealizedPnL: number; // totalValue - totalCost
  unrealizedPnLPct: number; // (unrealizedPnL / totalCost) * 100
  boughtAt: Date;
  lastUpdated: Date;
}

export interface TradeExecution {
  id: string;
  symbol: string;
  action: 'buy' | 'sell';
  price: number;
  quantity: number;
  totalValue: number;
  executedAt: Date;
  executedAtPrice: number; // Price when executed
}

interface PortfolioStore {
  cash: number;
  positions: PortfolioPosition[];
  trades: TradeExecution[];
  totalValue: number; // cash + sum(position.totalValue)
  totalCost: number; // sum(position.totalCost)
  realizedPnL: number;
  unrealizedPnL: number; // sum(position.unrealizedPnL)
  returnPct: number; // ((totalValue - initialCapital) / initialCapital) * 100

  // Actions
  buyStock: (symbol: string, name: string, quantity: number, price: number) => { success: boolean; message: string };
  sellStock: (symbol: string, quantity: number, price: number) => { success: boolean; message: string };
  updatePrice: (symbol: string, newPrice: number) => void;
  updateAllPrices: (prices: Record<string, number>) => void;
  getPosition: (symbol: string) => PortfolioPosition | null;
  getPortfolioMetrics: () => { totalValue: number; totalCost: number; unrealizedPnL: number; returnPct: number };
  resetPortfolio: (startingCash: number) => void;
}

const INITIAL_CASH = 100000000; // 100 million VND

export const usePortfolioStore = create<PortfolioStore>((set, get) => ({
  cash: INITIAL_CASH,
  positions: [],
  trades: [],
  totalValue: INITIAL_CASH,
  totalCost: 0,
  realizedPnL: 0,
  unrealizedPnL: 0,
  returnPct: 0,

  buyStock: (symbol: string, name: string, quantity: number, price: number) => {
    const state = get();
    const totalCost = price * quantity;

    if (state.cash < totalCost) {
      return { success: false, message: 'Tiền mặt không đủ để mua.' };
    }

    // Find or create position
    const existingPosition = state.positions.find((p) => p.symbol === symbol);
    const newPositions = [...state.positions];

    if (existingPosition) {
      // Update existing position
      const index = newPositions.findIndex((p) => p.symbol === symbol);
      const newQuantity = existingPosition.quantity + quantity;
      const newAvgPrice =
        (existingPosition.avgBuyPrice * existingPosition.quantity + price * quantity) / newQuantity;

      newPositions[index] = {
        ...existingPosition,
        quantity: newQuantity,
        avgBuyPrice: newAvgPrice,
        currentPrice: price,
        totalCost: newAvgPrice * newQuantity,
        totalValue: price * newQuantity,
        unrealizedPnL: price * newQuantity - newAvgPrice * newQuantity,
        unrealizedPnLPct: ((price - newAvgPrice) / newAvgPrice) * 100,
        lastUpdated: new Date(),
      };
    } else {
      // Create new position
      newPositions.push({
        symbol,
        name,
        quantity,
        avgBuyPrice: price,
        currentPrice: price,
        totalCost: price * quantity,
        totalValue: price * quantity,
        unrealizedPnL: 0,
        unrealizedPnLPct: 0,
        boughtAt: new Date(),
        lastUpdated: new Date(),
      });
    }

    // Record trade
    const newTrade: TradeExecution = {
      id: `trade_${Date.now()}`,
      symbol,
      action: 'buy',
      price,
      quantity,
      totalValue,
      executedAt: new Date(),
      executedAtPrice: price,
    };

    // Update store
    set({
      cash: state.cash - totalCost,
      positions: newPositions,
      trades: [newTrade, ...state.trades],
    });

    // Recalculate metrics
    get().updateAllPrices({});

    return { success: true, message: `Mua ${quantity} cổ phiếu ${symbol} tại ${price.toLocaleString()} VND.` };
  },

  sellStock: (symbol: string, quantity: number, price: number) => {
    const state = get();
    const position = state.positions.find((p) => p.symbol === symbol);

    if (!position || position.quantity < quantity) {
      return { success: false, message: 'Cổ phiếu nắm giữ không đủ để bán.' };
    }

    const totalRevenue = price * quantity;
    const profitPerShare = price - position.avgBuyPrice;
    const totalProfit = profitPerShare * quantity;

    const newPositions = [...state.positions];

    if (position.quantity === quantity) {
      // Remove position entirely
      const index = newPositions.findIndex((p) => p.symbol === symbol);
      newPositions.splice(index, 1);
    } else {
      // Reduce position
      const index = newPositions.findIndex((p) => p.symbol === symbol);
      const newQuantity = position.quantity - quantity;
      newPositions[index] = {
        ...position,
        quantity: newQuantity,
        currentPrice: price,
        totalCost: position.avgBuyPrice * newQuantity,
        totalValue: price * newQuantity,
        unrealizedPnL: (price - position.avgBuyPrice) * newQuantity,
        unrealizedPnLPct: ((price - position.avgBuyPrice) / position.avgBuyPrice) * 100,
        lastUpdated: new Date(),
      };
    }

    // Record trade
    const newTrade: TradeExecution = {
      id: `trade_${Date.now()}`,
      symbol,
      action: 'sell',
      price,
      quantity,
      totalValue: totalRevenue,
      executedAt: new Date(),
      executedAtPrice: price,
    };

    set({
      cash: state.cash + totalRevenue,
      positions: newPositions,
      trades: [newTrade, ...state.trades],
      realizedPnL: state.realizedPnL + totalProfit,
    });

    // Recalculate metrics
    get().updateAllPrices({});

    return {
      success: true,
      message: `Bán ${quantity} cổ phiếu ${symbol} thu về ${totalRevenue.toLocaleString()} VND. Lãi/Lỗ: ${totalProfit.toLocaleString()} VND.`,
    };
  },

  updatePrice: (symbol: string, newPrice: number) => {
    const state = get();
    const position = state.positions.find((p) => p.symbol === symbol);

    if (!position) return;

    const updatedPositions = state.positions.map((p) => {
      if (p.symbol === symbol) {
        const newValue = newPrice * p.quantity;
        const newUnrealizedPnL = newValue - p.totalCost;
        const newUnrealizedPnLPct = (newUnrealizedPnL / p.totalCost) * 100;

        return {
          ...p,
          currentPrice: newPrice,
          totalValue: newValue,
          unrealizedPnL: newUnrealizedPnL,
          unrealizedPnLPct: newUnrealizedPnLPct,
          lastUpdated: new Date(),
        };
      }
      return p;
    });

    set({ positions: updatedPositions });

    // Recalculate metrics
    get().updateAllPrices({});
  },

  updateAllPrices: (prices: Record<string, number>) => {
    const state = get();

    const updatedPositions = state.positions.map((p) => {
      const newPrice = prices[p.symbol] ?? p.currentPrice;
      const newValue = newPrice * p.quantity;
      const newUnrealizedPnL = newValue - p.totalCost;
      const newUnrealizedPnLPct = p.totalCost > 0 ? (newUnrealizedPnL / p.totalCost) * 100 : 0;

      return {
        ...p,
        currentPrice: newPrice,
        totalValue: newValue,
        unrealizedPnL: newUnrealizedPnL,
        unrealizedPnLPct: newUnrealizedPnLPct,
        lastUpdated: new Date(),
      };
    });

    // Calculate portfolio metrics
    const totalPositionValue = updatedPositions.reduce((sum, p) => sum + p.totalValue, 0);
    const totalValue = state.cash + totalPositionValue;
    const totalCost = updatedPositions.reduce((sum, p) => sum + p.totalCost, 0);
    const totalUnrealizedPnL = updatedPositions.reduce((sum, p) => sum + p.unrealizedPnL, 0);
    const totalPnL = state.realizedPnL + totalUnrealizedPnL;
    const returnPct = totalValue > 0 ? ((totalValue - INITIAL_CASH) / INITIAL_CASH) * 100 : 0;

    set({
      positions: updatedPositions,
      totalValue,
      totalCost,
      unrealizedPnL: totalUnrealizedPnL,
      returnPct,
    });
  },

  getPosition: (symbol: string) => {
    const state = get();
    return state.positions.find((p) => p.symbol === symbol) || null;
  },

  getPortfolioMetrics: () => {
    const state = get();
    return {
      totalValue: state.totalValue,
      totalCost: state.totalCost,
      unrealizedPnL: state.unrealizedPnL,
      returnPct: state.returnPct,
    };
  },

  resetPortfolio: (startingCash: number = INITIAL_CASH) => {
    set({
      cash: startingCash,
      positions: [],
      trades: [],
      totalValue: startingCash,
      totalCost: 0,
      realizedPnL: 0,
      unrealizedPnL: 0,
      returnPct: 0,
    });
  },
}));
