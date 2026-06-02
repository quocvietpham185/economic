import { create } from 'zustand';

/**
 * NATIONAL (PARLIAMENT) STORE
 * 
 * Simple political economy game:
 * - 10 policy questions (economic policy choices)
 * - Each choice affects macro indicators
 * - Win condition: Balanced growth, low inequality, high approval
 */

export interface PolicyChoice {
  id: string;
  question: string;
  options: Array<{
    label: string;
    description: string;
    economicImpact: {
      gdp?: number; // percentage change
      inflation?: number;
      unemployment?: number;
      inequality?: number;
      publickApproval?: number;
    };
  }>;
}

export interface NationalDecision {
  policyId: string;
  chosenOption: number; // index of chosen option
  impact: Record<string, number>;
  description: string;
}

export interface NationalOutcome {
  gdp: number;
  inflation: number;
  unemployment: number;
  inequality: number; // Gini coefficient 0-100
  publicApproval: number; // 0-100
  score: number;
}

interface NationalStore {
  currentQuestion: number; // 0-9
  decisions: NationalDecision[];
  outcomes: NationalOutcome;
  gameStatus: 'active' | 'completed';
  finalScore: number;
  finalXP: number;

  // Actions
  startGame: () => void;
  choosePolicyOption: (policyId: string, optionIndex: number) => { success: boolean; message: string };
  skipQuestion: () => void;
  calculateFinalOutcome: () => NationalOutcome;
  endGame: () => { score: number; xp: number };
  resetGame: () => void;
}

const POLICY_QUESTIONS: PolicyChoice[] = [
  {
    id: 'tax_policy',
    question: '1️⃣ Chính sách thuế: Bạn sẽ?',
    options: [
      {
        label: 'Tăng thuế suất để tăng doanh thu chính phủ',
        description: 'Thu ngân sách nhiều hơn nhưng doanh nghiệp chảy vốn',
        economicImpact: { gdp: -2, publickApproval: -10, inequality: -5 },
      },
      {
        label: 'Hạ thuế suất để khuyến khích đầu tư',
        description: 'Kích thích kinh tế nhưng giảm ngân sách xã hội',
        economicImpact: { gdp: 3, unemployment: -2, publickApproval: 5, inequality: 5 },
      },
      {
        label: 'Tăng thuế cho giàu, giảm thuế cho nghèo',
        description: 'Tái phân phối nhưng phức tạp',
        economicImpact: { inequality: -10, publickApproval: 15, gdp: 1 },
      },
    ],
  },
  {
    id: 'education',
    question: '2️⃣ Giáo dục: Quyết định nào?',
    options: [
      {
        label: 'Tăng đầu tư giáo dục (xây thêm trường học)',
        description: 'Cải thiện chất lượng nhân lực dài hạn',
        economicImpact: { gdp: 2, unemployment: -1, publickApproval: 20 },
      },
      {
        label: 'Cắt giảm chi phí giáo dục',
        description: 'Tiết kiệm ngân sách ngắn hạn',
        economicImpact: { gdp: -1, unemployment: 2, publickApproval: -15 },
      },
      {
        label: 'Cho phép các trường tư nhân tự do cạnh tranh',
        description: 'Giảm áp lực ngân sách nhưng tăng bất bình đẳng',
        economicImpact: { gdp: 1, inequality: 8, publickApproval: -5 },
      },
    ],
  },
  {
    id: 'healthcare',
    question: '3️⃣ Y tế: Chiến lược nào?',
    options: [
      {
        label: 'Y tế công miễn phí cho toàn dân',
        description: 'Công bằng nhưng tốn kém',
        economicImpact: { publickApproval: 25, gdp: -2, inequality: -15 },
      },
      {
        label: 'Hệ thống bảo hiểm y tế tự nguyện',
        description: 'Thị trường quản lý, không công bằng',
        economicImpact: { publickApproval: -10, inequality: 10 },
      },
      {
        label: 'Hỗn hợp công-tư (bảo hiểm + công)',
        description: 'Cân bằng giữa hiệu quả và công bằng',
        economicImpact: { publickApproval: 10, inequality: -5, gdp: 1 },
      },
    ],
  },
  {
    id: 'inflation_target',
    question: '4️⃣ Chính sách tiền tệ: NHNN nên?',
    options: [
      {
        label: 'Chỉ định lạm phát mục tiêu 2-3%',
        description: 'Tiền tệ ổn định, tăng trưởng chậm',
        economicImpact: { inflation: -2, gdp: -1, unemployment: 1 },
      },
      {
        label: 'Chỉ định lạm phát 4-5% (nới lỏng)',
        description: 'Kích thích tăng trưởng nhưng rủi ro lạm phát',
        economicImpact: { gdp: 2, inflation: 2, unemployment: -1 },
      },
      {
        label: 'Cho thị trường quyết định (float tự do)',
        description: 'Rủi ro lạm phát cao',
        economicImpact: { gdp: 1, inflation: 3 },
      },
    ],
  },
  {
    id: 'climate_policy',
    question: '5️⃣ Môi trường: Ưu tiên?',
    options: [
      {
        label: 'Cấp tốc chuyển sang năng lượng sạch',
        description: 'Tốt cho môi trường, chi phí cao ngắn hạn',
        economicImpact: { gdp: -2, unemployment: 2, publickApproval: 15 },
      },
      {
        label: 'Dần chuyển đổi (10-15 năm)',
        description: 'Cân bằng hơn',
        economicImpact: { gdp: 0.5, publickApproval: 5 },
      },
      {
        label: 'Ưu tiên tăng trưởng kinh tế, bỏ qua môi trường',
        description: 'Ngắn hạn tốt, dài hạn kém',
        economicImpact: { gdp: 2, publickApproval: -20 },
      },
    ],
  },
];

export const useNationalStore = create<NationalStore>((set, get) => ({
  currentQuestion: 0,
  decisions: [],
  outcomes: {
    gdp: 6.0,
    inflation: 3.5,
    unemployment: 2.0,
    inequality: 35,
    publicApproval: 50,
    score: 0,
  },
  gameStatus: 'active',
  finalScore: 0,
  finalXP: 0,

  startGame: () => {
    set({
      currentQuestion: 0,
      decisions: [],
      outcomes: {
        gdp: 6.0,
        inflation: 3.5,
        unemployment: 2.0,
        inequality: 35,
        publicApproval: 50,
        score: 0,
      },
      gameStatus: 'active',
      finalScore: 0,
      finalXP: 0,
    });
    console.log('[NationalStore] Game started');
  },

  choosePolicyOption: (policyId: string, optionIndex: number) => {
    const state = get();
    if (state.gameStatus !== 'active') {
      return { success: false, message: 'Game không hoạt động.' };
    }

    const policy = POLICY_QUESTIONS.find((p) => p.id === policyId);
    if (!policy || optionIndex < 0 || optionIndex >= policy.options.length) {
      return { success: false, message: 'Lựa chọn không hợp lệ.' };
    }

    const chosenOption = policy.options[optionIndex];
    const impact = chosenOption.economicImpact;

    // Update outcomes
    const updatedOutcomes = { ...state.outcomes };
    if (impact.gdp) updatedOutcomes.gdp += impact.gdp;
    if (impact.inflation) updatedOutcomes.inflation += impact.inflation;
    if (impact.unemployment) updatedOutcomes.unemployment += impact.unemployment;
    if (impact.inequality) updatedOutcomes.inequality += impact.inequality;
    if (impact.publickApproval) updatedOutcomes.publicApproval += impact.publickApproval;

    // Clamp values
    updatedOutcomes.gdp = Math.max(0, Math.min(10, updatedOutcomes.gdp));
    updatedOutcomes.inflation = Math.max(0, Math.min(15, updatedOutcomes.inflation));
    updatedOutcomes.unemployment = Math.max(0, Math.min(10, updatedOutcomes.unemployment));
    updatedOutcomes.inequality = Math.max(0, Math.min(100, updatedOutcomes.inequality));
    updatedOutcomes.publicApproval = Math.max(0, Math.min(100, updatedOutcomes.publicApproval));

    const newDecision: NationalDecision = {
      policyId,
      chosenOption: optionIndex,
      impact,
      description: chosenOption.label,
    };

    const nextQuestion = state.currentQuestion + 1;
    const gameComplete = nextQuestion >= POLICY_QUESTIONS.length;

    set({
      decisions: [...state.decisions, newDecision],
      outcomes: updatedOutcomes,
      currentQuestion: nextQuestion,
      gameStatus: gameComplete ? 'completed' : 'active',
    });

    if (gameComplete) {
      get().endGame();
    }

    return { success: true, message: `Lựa chọn: ${chosenOption.label}` };
  },

  skipQuestion: () => {
    const state = get();
    if (state.gameStatus !== 'active') {
      return;
    }

    const nextQuestion = state.currentQuestion + 1;
    const gameComplete = nextQuestion >= POLICY_QUESTIONS.length;

    set({
      currentQuestion: nextQuestion,
      gameStatus: gameComplete ? 'completed' : 'active',
    });

    if (gameComplete) {
      get().endGame();
    }
  },

  calculateFinalOutcome: () => {
    const state = get();

    // Calculate score based on outcomes
    // Ideal: GDP 6-7%, Inflation 2-3%, Unemployment 2-3%, Inequality < 35, Approval > 60
    let score = 0;

    // GDP bonus
    const gdpDiff = Math.abs(state.outcomes.gdp - 6.5);
    score += Math.max(0, 20 - gdpDiff * 5);

    // Inflation bonus
    const inflationDiff = Math.abs(state.outcomes.inflation - 2.5);
    score += Math.max(0, 20 - inflationDiff * 5);

    // Unemployment bonus
    const unempDiff = Math.abs(state.outcomes.unemployment - 2.5);
    score += Math.max(0, 20 - unempDiff * 5);

    // Inequality penalty
    score += Math.max(0, 20 - state.outcomes.inequality * 0.2);

    // Approval bonus
    score += state.outcomes.publicApproval * 0.2;

    // Decision quality bonus
    score += state.decisions.length * 5;

    return {
      ...state.outcomes,
      score: Math.round(score),
    };
  },

  endGame: () => {
    const outcome = get().calculateFinalOutcome();
    const xp = Math.round(outcome.score / 2); // 1 score point = 0.5 XP

    set({
      finalScore: outcome.score,
      finalXP: xp,
      gameStatus: 'completed',
    });

    console.log(`[NationalStore] Game complete. Score: ${outcome.score}, XP: ${xp}`);

    return { score: outcome.score, xp };
  },

  resetGame: () => {
    set({
      currentQuestion: 0,
      decisions: [],
      outcomes: {
        gdp: 6.0,
        inflation: 3.5,
        unemployment: 2.0,
        inequality: 35,
        publicApproval: 50,
        score: 0,
      },
      gameStatus: 'active',
      finalScore: 0,
      finalXP: 0,
    });
  },
}));

export { POLICY_QUESTIONS };
