import { create } from 'zustand';

/**
 * BUSINESS STORE
 * 
 * CEO Startup game store.
 * Simulates 12-month business lifecycle:
 * - Monthly financial decisions (hiring, marketing, pricing)
 * - Revenue/cost tracking
 * - Fundraising rounds
 * - Exit/acquisition scenarios
 */

export interface BusinessFinancials {
  month: number;
  revenue: number;
  cogs: number; // Cost of Goods Sold
  opex: number; // Operating Expenses
  netIncome: number;
  cash: number;
  runway: number; // months of cash
}

export interface BusinessMetrics {
  mrr: number; // Monthly Recurring Revenue
  churn: number; // Customer churn rate %
  ltv: number; // Lifetime Value per customer
  cac: number; // Customer Acquisition Cost
  customerCount: number;
  employeeCount: number;
  burnRate: number;
}

export interface BusinessDecision {
  month: number;
  type: 'hire' | 'marketing' | 'pricing' | 'fundraise' | 'cut_costs';
  impact: {
    revenue?: number;
    expenses?: number;
    customers?: number;
    runway?: number;
  };
  description: string;
}

interface BusinessStore {
  businessName: string;
  industry: 'saas' | 'ecommerce' | 'logistics' | 'fintech';
  stage: 'seed' | 'series_a' | 'series_b' | 'growth' | 'exit';
  currentMonth: number; // 0-12
  financials: BusinessFinancials[];
  metrics: BusinessMetrics;
  decisions: BusinessDecision[];
  fundraisingRounds: Array<{ round: string; amount: number; valuation: number; month: number }>;
  gameStatus: 'active' | 'bootstrapped' | 'exited' | 'bankruptcy';
  finalValuation: number;
  finalXP: number;

  // Actions
  startBusiness: (name: string, industry: 'saas' | 'ecommerce' | 'logistics' | 'fintech') => void;
  hireEmployee: () => { success: boolean; message: string };
  launchMarketing: () => { success: boolean; message: string };
  adjustPricing: (direction: 'increase' | 'decrease') => { success: boolean; message: string };
  fundraise: (targetAmount: number) => { success: boolean; message: string };
  cutCosts: () => { success: boolean; message: string };
  advanceMonth: () => void;
  endGame: () => { valuation: number; xp: number };
  resetBusiness: () => void;
}

export const useBusinessStore = create<BusinessStore>((set, get) => ({
  businessName: '',
  industry: 'saas',
  stage: 'seed',
  currentMonth: 0,
  financials: [],
  metrics: {
    mrr: 0,
    churn: 0.05, // 5% monthly churn
    ltv: 0,
    cac: 0,
    customerCount: 10,
    employeeCount: 1,
    burnRate: 50000,
  },
  decisions: [],
  fundraisingRounds: [],
  gameStatus: 'active',
  finalValuation: 0,
  finalXP: 0,

  startBusiness: (name: string, industry: 'saas' | 'ecommerce' | 'logistics' | 'fintech') => {
    const initialCash = 1000000; // 1M seed funding

    const industryDefaults: Record<string, Partial<BusinessMetrics>> = {
      saas: { mrr: 50000, churn: 0.05, customerCount: 50, employeeCount: 2, burnRate: 100000 },
      ecommerce: { mrr: 100000, churn: 0.1, customerCount: 500, employeeCount: 3, burnRate: 80000 },
      logistics: { mrr: 150000, churn: 0.08, customerCount: 30, employeeCount: 5, burnRate: 120000 },
      fintech: { mrr: 80000, churn: 0.07, customerCount: 100, employeeCount: 4, burnRate: 150000 },
    };

    const defaults = industryDefaults[industry] || industryDefaults.saas;

    const initialMetrics: BusinessMetrics = {
      mrr: defaults.mrr ?? 50000,
      churn: defaults.churn ?? 0.05,
      ltv: (defaults.mrr ?? 50000) * 12 * (1 - (defaults.churn ?? 0.05)),
      cac: (defaults.mrr ?? 50000) * 1.5, // CAC = 1.5x monthly revenue
      customerCount: defaults.customerCount ?? 50,
      employeeCount: defaults.employeeCount ?? 1,
      burnRate: defaults.burnRate ?? 100000,
    };

    const initialFinancial: BusinessFinancials = {
      month: 0,
      revenue: initialMetrics.mrr,
      cogs: initialMetrics.mrr * 0.3,
      opex: initialMetrics.burnRate,
      netIncome: initialMetrics.mrr - initialMetrics.mrr * 0.3 - initialMetrics.burnRate,
      cash: initialCash,
      runway: initialCash / initialMetrics.burnRate,
    };

    set({
      businessName: name,
      industry,
      stage: 'seed',
      currentMonth: 0,
      metrics: initialMetrics,
      financials: [initialFinancial],
      decisions: [],
      fundraisingRounds: [],
      gameStatus: 'active',
      finalValuation: 0,
      finalXP: 0,
    });

    console.log(`[BusinessStore] Started ${industry} business: ${name}`);
  },

  hireEmployee: () => {
    const state = get();
    if (state.gameStatus !== 'active') {
      return { success: false, message: 'Game không hoạt động.' };
    }

    const salary = 40000;
    const lastFinancial = state.financials[state.financials.length - 1];

    if (lastFinancial.cash < salary * 3) {
      // Need 3 months runway
      return { success: false, message: 'Tiền mặt không đủ để thuê nhân viên (tối thiểu 3 tháng lương).' };
    }

    const updatedMetrics = { ...state.metrics };
    updatedMetrics.employeeCount++;
    updatedMetrics.burnRate += salary;
    updatedMetrics.mrr *= 1.15; // 15% revenue lift per hire

    const newDecision: BusinessDecision = {
      month: state.currentMonth,
      type: 'hire',
      impact: {
        expenses: salary,
        revenue: updatedMetrics.mrr * 0.15,
      },
      description: `Thuê nhân viên thứ ${updatedMetrics.employeeCount}. Tăng doanh thu +15%, chi phí +${salary.toLocaleString()} VND/tháng.`,
    };

    set({
      metrics: updatedMetrics,
      decisions: [newDecision, ...state.decisions],
    });

    return { success: true, message: `Thuê nhân viên thứ ${updatedMetrics.employeeCount} thành công.` };
  },

  launchMarketing: () => {
    const state = get();
    if (state.gameStatus !== 'active') {
      return { success: false, message: 'Game không hoạt động.' };
    }

    const marketingBudget = 50000;
    const lastFinancial = state.financials[state.financials.length - 1];

    if (lastFinancial.cash < marketingBudget) {
      return { success: false, message: 'Tiền mặt không đủ cho chiến dịch marketing.' };
    }

    const updatedMetrics = { ...state.metrics };
    const newCustomers = Math.round(state.metrics.customerCount * 0.3); // 30% new customers
    updatedMetrics.customerCount += newCustomers;
    updatedMetrics.mrr = updatedMetrics.customerCount * (state.metrics.mrr / state.metrics.customerCount); // Recalc

    const newDecision: BusinessDecision = {
      month: state.currentMonth,
      type: 'marketing',
      impact: {
        revenue: updatedMetrics.mrr - state.metrics.mrr,
        expenses: marketingBudget,
        customers: newCustomers,
      },
      description: `Chiến dịch marketing. Thêm ${newCustomers} khách hàng, chi phí ${marketingBudget.toLocaleString()} VND.`,
    };

    set({
      metrics: updatedMetrics,
      decisions: [newDecision, ...state.decisions],
    });

    return { success: true, message: `Chiến dịch marketing đạt ${newCustomers} khách hàng mới.` };
  },

  adjustPricing: (direction: 'increase' | 'decrease') => {
    const state = get();
    if (state.gameStatus !== 'active') {
      return { success: false, message: 'Game không hoạt động.' };
    }

    const updatedMetrics = { ...state.metrics };

    if (direction === 'increase') {
      // Increase price 15%, lose 10% of customers
      updatedMetrics.mrr *= 1.15 * 0.9;
      updatedMetrics.customerCount = Math.round(updatedMetrics.customerCount * 0.9);
    } else {
      // Decrease price 15%, gain 20% of customers
      updatedMetrics.mrr *= 0.85 * 1.2;
      updatedMetrics.customerCount = Math.round(updatedMetrics.customerCount * 1.2);
    }

    const newDecision: BusinessDecision = {
      month: state.currentMonth,
      type: 'pricing',
      impact: {
        revenue: updatedMetrics.mrr - state.metrics.mrr,
        customers: updatedMetrics.customerCount - state.metrics.customerCount,
      },
      description: `Điều chỉnh giá ${direction === 'increase' ? '↑ tăng' : '↓ giảm'}. MRR: ${updatedMetrics.mrr.toLocaleString()} VND, Khách hàng: ${updatedMetrics.customerCount}.`,
    };

    set({
      metrics: updatedMetrics,
      decisions: [newDecision, ...state.decisions],
    });

    return { success: true, message: `Điều chỉnh giá ${direction === 'increase' ? 'tăng' : 'giảm'} thành công.` };
  },

  fundraise: (targetAmount: number) => {
    const state = get();
    if (state.gameStatus !== 'active') {
      return { success: false, message: 'Game không hoạt động.' };
    }

    const lastFinancial = state.financials[state.financials.length - 1];

    // Simplified valuation: 12x monthly revenue
    const valuation = state.metrics.mrr * 12;
    const roundName = state.stage === 'seed' ? 'Seed' : state.stage === 'series_a' ? 'Series A' : 'Series B';

    const newRound = {
      round: roundName,
      amount: targetAmount,
      valuation,
      month: state.currentMonth,
    };

    // Update stage
    let newStage = state.stage;
    if (state.stage === 'seed') newStage = 'series_a';
    else if (state.stage === 'series_a') newStage = 'series_b';

    set({
      fundraisingRounds: [newRound, ...state.fundraisingRounds],
      stage: newStage,
    });

    return { success: true, message: `Gọi vốn ${roundName}: ${targetAmount.toLocaleString()} VND tại định giá ${valuation.toLocaleString()} VND.` };
  },

  cutCosts: () => {
    const state = get();
    if (state.gameStatus !== 'active') {
      return { success: false, message: 'Game không hoạt động.' };
    }

    const updatedMetrics = { ...state.metrics };
    updatedMetrics.burnRate *= 0.8; // Cut costs 20%
    updatedMetrics.employeeCount = Math.max(1, Math.round(updatedMetrics.employeeCount * 0.8));

    const newDecision: BusinessDecision = {
      month: state.currentMonth,
      type: 'cut_costs',
      impact: {
        expenses: -state.metrics.burnRate * 0.2,
      },
      description: `Cắt giảm chi phí 20%. Burn rate: ${updatedMetrics.burnRate.toLocaleString()} VND/tháng, Nhân viên: ${updatedMetrics.employeeCount}.`,
    };

    set({
      metrics: updatedMetrics,
      decisions: [newDecision, ...state.decisions],
    });

    return { success: true, message: `Cắt giảm chi phí thành công. Burn rate giảm 20%.` };
  },

  advanceMonth: () => {
    const state = get();
    if (state.gameStatus !== 'active' || state.currentMonth >= 12) {
      state.currentMonth >= 12 && get().endGame();
      return;
    }

    const prevFinancial = state.financials[state.financials.length - 1];

    // Simulate churn
    const churnedCustomers = Math.round(state.metrics.customerCount * state.metrics.churn);
    const retainedCustomers = state.metrics.customerCount - churnedCustomers;

    const revenue = state.metrics.mrr;
    const cogs = revenue * 0.3;
    const opex = state.metrics.burnRate;
    const netIncome = revenue - cogs - opex;

    const newCash = prevFinancial.cash + netIncome;
    const runway = opex > 0 ? newCash / opex : 999;

    const newFinancial: BusinessFinancials = {
      month: state.currentMonth + 1,
      revenue,
      cogs,
      opex,
      netIncome,
      cash: newCash,
      runway,
    };

    // Bankruptcy check
    let gameStatus: typeof state.gameStatus = state.gameStatus;
    if (newCash < 0) {
      gameStatus = 'bankruptcy';
    }

    set({
      currentMonth: state.currentMonth + 1,
      financials: [...state.financials, newFinancial],
      gameStatus,
    });
  },

  endGame: () => {
    const state = get();

    // Calculate final valuation
    const finalMetrics = state.metrics;
    const baseValuation = finalMetrics.mrr * 12; // 1 year MRR
    const multiplier = state.gameStatus === 'bankruptcy' ? 0 : 1 + (state.currentMonth / 12) * 0.5; // Growth bonus
    const finalValuation = baseValuation * multiplier;

    const xp = Math.round((finalValuation / 1000000) * 100); // $1M = 100 XP

    set({
      finalValuation,
      finalXP: xp,
      gameStatus: state.gameStatus === 'bankruptcy' ? 'bankruptcy' : 'exited',
    });

    console.log(`[BusinessStore] Game ended. Valuation: ${finalValuation.toLocaleString()}, XP: ${xp}`);

    return { valuation: finalValuation, xp };
  },

  resetBusiness: () => {
    set({
      businessName: '',
      industry: 'saas',
      stage: 'seed',
      currentMonth: 0,
      financials: [],
      metrics: {
        mrr: 0,
        churn: 0.05,
        ltv: 0,
        cac: 0,
        customerCount: 10,
        employeeCount: 1,
        burnRate: 50000,
      },
      decisions: [],
      fundraisingRounds: [],
      gameStatus: 'active',
      finalValuation: 0,
      finalXP: 0,
    });
  },
}));
