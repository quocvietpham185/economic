/**
 * QUIZ ENGINE
 * 
 * Generates and manages quiz questions based on Knowledge Cards.
 * Supports pre-defined questions and dynamic generation.
 */

export interface QuizQuestion {
  id: string;
  cardId: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

export interface QuizSession {
  cardId: string;
  question: string;
  options: string[];
  correctIndex: number;
  userAnswer: number | null;
  isCorrect: boolean | null;
  explanation: string;
}

/**
 * Pre-defined quiz questions for each Knowledge Card
 */
const QUIZ_CATALOG: Record<string, QuizQuestion> = {
  'KC_DCF_BASICS': {
    id: 'quiz_dcf_001',
    cardId: 'KC_DCF_BASICS',
    question: 'Trong công thức DCF, khi lãi suất chiết khấu (r) tăng, giá trị hiện tại (PV) sẽ:',
    options: [
      'Tăng lên',
      'Giảm xuống',
      'Giữ nguyên',
      'Tăng rồi giảm'
    ],
    correctIndex: 1,
    explanation: 'Khi r tăng, mẫu số trong công thức PV = CF/(1+r)^n lớn hơn, dẫn đến PV giảm. Đây là mối quan hệ nghịch đảo.'
  },
  
  'KC_INFLATION_IMPACT': {
    id: 'quiz_inflation_001',
    cardId: 'KC_INFLATION_IMPACT',
    question: 'Nếu lạm phát là 10% hàng năm, sức mua của 100M VND năm sau sẽ bằng bao nhiêu?',
    options: [
      '110M VND',
      '90M VND',
      'Khoảng 85-90M VND (mặc dù danh nghĩa vẫn 100M)',
      '100M VND (lạm phát không ảnh hưởng)'
    ],
    correctIndex: 2,
    explanation: 'Lạm phát làm giảm sức mua. 100M VND hôm nay có sức mua bằng 90-100M VND trong 1 năm nếu lạm phát 10%.'
  },

  'KC_PEAD_ANOMALY': {
    id: 'quiz_pead_001',
    cardId: 'KC_PEAD_ANOMALY',
    question: 'PEAD (Post-Earnings Announcement Drift) xảy ra chủ yếu vì:',
    options: [
      'Thị trường là hiệu quả hoàn toàn và phản ứng ngay',
      'Thị trường cần thời gian để xử lý thông tin EPS mới',
      'Giá cổ phiếu được quyết định bởi NHNN',
      'Không ai quan tâm đến EPS'
    ],
    correctIndex: 1,
    explanation: 'PEAD là một minh chứng cho thấy thị trường không hoàn toàn hiệu quả. Nhà đầu tư cần thời gian để phân tích và phản ứng với EPS surprise.'
  },

  'KC_LOSS_AVERSION': {
    id: 'quiz_loss_aversion_001',
    cardId: 'KC_LOSS_AVERSION',
    question: 'Loss aversion bias khiến nhà đầu tư có xu hướng:',
    options: [
      'Mua cổ phiếu khi giá cao',
      'Giữ cổ phiếu lỗ quá lâu (hy vọng phục hồi)',
      'Bán quá sớm khi lợi nhuận',
      'Cả B và C đều đúng'
    ],
    correctIndex: 3,
    explanation: 'Loss aversion khiến nhà đầu tư sợ mất mát hơn mong lợi lãi. Nó dẫn đến việc giữ mã lỗ quá lâu và bán quá sớm khi lợi nhuận.'
  },

  'KC_MSCI_UPGRADE': {
    id: 'quiz_msci_001',
    cardId: 'KC_MSCI_UPGRADE',
    question: 'Khi Việt Nam được nâng hạng từ Frontier → Emerging trong MSCI Index, điều gì có thể xảy ra?',
    options: [
      'Lượng ETF vào Việt Nam tăng (passive flow)',
      'Tỷ lệ P/E định giá tăng',
      'Cổ phiếu có thể tăng mạnh trước sự kiện',
      'Tất cả đều có thể xảy ra'
    ],
    correctIndex: 3,
    explanation: 'MSCI upgrade là một sự kiện được kỳ vọng mạnh. Lượng tiền vào tăng → giá tăng → định giá (P/E) tăng. Sự kiện có thể tăng trước (anticipation).'
  }
};

/**
 * Get quiz question for a specific Knowledge Card
 */
export const getQuizQuestion = (cardId: string): QuizQuestion | null => {
  return QUIZ_CATALOG[cardId] || null;
};

/**
 * Create a quiz session from a card's question
 */
export const createQuizSession = (cardId: string): QuizSession | null => {
  const question = getQuizQuestion(cardId);
  if (!question) return null;

  return {
    cardId,
    question: question.question,
    options: question.options,
    correctIndex: question.correctIndex,
    userAnswer: null,
    isCorrect: null,
    explanation: question.explanation || '',
  };
};

/**
 * Submit quiz answer and get result
 */
export const submitQuizAnswer = (session: QuizSession, userAnswer: number): QuizSession => {
  return {
    ...session,
    userAnswer,
    isCorrect: userAnswer === session.correctIndex,
  };
};

/**
 * Generate a random quiz from any unlocked card
 */
export const generateRandomQuiz = (unlockedCardIds: string[]): QuizSession | null => {
  if (unlockedCardIds.length === 0) return null;

  const randomCardId = unlockedCardIds[Math.floor(Math.random() * unlockedCardIds.length)];
  return createQuizSession(randomCardId);
};

/**
 * Get quiz for a specific category
 */
export const getQuizByCategory = (category: string, cardIds: string[]): QuizSession | null => {
  // In a real implementation, this would filter cards by category
  // For now, just return a random one from the available cards
  if (cardIds.length === 0) return null;
  return createQuizSession(cardIds[0]);
};

/**
 * Calculate quiz performance metrics
 */
export interface QuizMetrics {
  totalAttempts: number;
  passedAttempts: number;
  passRate: number;
  averageAttempts: number;
}

export const calculateQuizMetrics = (quizResults: Array<{ passed: boolean; attempts: number }>): QuizMetrics => {
  const totalAttempts = quizResults.length;
  const passedAttempts = quizResults.filter((q) => q.passed).length;
  const totalAttempts_count = quizResults.reduce((sum, q) => sum + q.attempts, 0);

  return {
    totalAttempts,
    passedAttempts,
    passRate: totalAttempts > 0 ? (passedAttempts / totalAttempts) * 100 : 0,
    averageAttempts: totalAttempts > 0 ? totalAttempts_count / totalAttempts : 0,
  };
};
