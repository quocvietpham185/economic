import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * KNOWLEDGE CARDS STORE
 * 
 * Manages Knowledge Card unlock system, player learning progress, and quiz state.
 * Knowledge Cards are triggered when specific causal rules fire or when educational
 * milestones are reached.
 */

export interface KnowledgeCard {
  id: string;
  title: string;
  category: 'economics' | 'investing' | 'business' | 'policy' | 'psychology';
  difficulty: 1 | 2 | 3 | 4 | 5;
  content: string;
  lesson_excerpt: string;
  source_citation: string;
  unlocked_by_rule?: string; // CR_XXX that triggers this KC
  unlocked_by_milestone?: string;
  quiz_question?: string;
  quiz_options?: string[];
  quiz_correct_index?: number;
  estimated_read_time: number; // minutes
}

export interface UnlockedCard {
  cardId: string;
  unlockedAt: Date;
  quiz_attempted: boolean;
  quiz_passed: boolean;
  quiz_attempts: number;
}

export interface LearningPath {
  name: string;
  description: string;
  cards: string[]; // KC IDs in order
  progress: number; // % completed
}

interface KnowledgeCardStore {
  allCards: KnowledgeCard[];
  unlockedCards: UnlockedCard[];
  learningPaths: LearningPath[];
  currentLearningPath?: string;

  // Actions
  getCard: (id: string) => KnowledgeCard | undefined;
  unlockCard: (cardId: string, reason: 'rule_trigger' | 'milestone' | 'manual') => void;
  isCardUnlocked: (cardId: string) => boolean;
  getUnlockedCard: (cardId: string) => UnlockedCard | undefined;
  markQuizAttempted: (cardId: string, passed: boolean) => void;
  getCardsByCategory: (category: string) => KnowledgeCard[];
  getUnlockedCount: () => number;
  getTotalCount: () => number;
  initializeLearningPaths: () => void;
  progressLearningPath: (pathId: string) => number;
}

// Pre-defined Knowledge Cards catalog
const KNOWLEDGE_CARDS: KnowledgeCard[] = [
  {
    id: 'KC_DCF_BASICS',
    title: 'Định giá dòng tiền chiết khấu (DCF)',
    category: 'investing',
    difficulty: 3,
    content: `Định giá DCF là một phương pháp xác định giá trị hiện tại của một công ty dựa trên các dòng tiền mà nó sẽ tạo ra trong tương lai.

Công thức: PV = CF₁/(1+r)¹ + CF₂/(1+r)² + ... + CFₙ/(1+r)ⁿ

Trong đó:
- CF = Dòng tiền dự kiến
- r = Tỷ lệ chiết khấu (WACC)
- n = Năm

Khi lãi suất tăng → r tăng → PV giảm (giá cổ phiếu giảm)
Khi lãi suất giảm → r giảm → PV tăng (giá cổ phiếu tăng)`,
    lesson_excerpt: 'Lãi suất ảnh hưởng trực tiếp đến định giá cổ phiếu qua hệ số chiết khấu.',
    source_citation: 'Damodaran, A. (2012). Investment Valuation: Tools and Techniques',
    unlocked_by_rule: 'CR_001',
    quiz_question: 'Khi lãi suất tăng 0.5%, DCF định giá sẽ:',
    quiz_options: ['Tăng vì chi phí vay cao hơn', 'Giảm vì hệ số chiết khấu tăng', 'Không thay đổi', 'Tăng sau đó giảm'],
    quiz_correct_index: 1,
    estimated_read_time: 5,
  },
  {
    id: 'KC_INFLATION_IMPACT',
    title: 'Tác động của lạm phát lên nền kinh tế',
    category: 'economics',
    difficulty: 2,
    content: `Lạm phát là sự tăng giá chung của hàng hóa và dịch vụ, làm giảm sức mua của đồng tiền.

Tác động tiêu cực:
- Người tiết kiệm bị "ăn mòn" sự tiết kiệm
- Lợi nhuận doanh nghiệp giảm (chi phí tăng nhanh hơn giá bán)
- Tỷ lệ thất nghiệp tăng (thóc lạo từ doanh nghiệp)

Chính sách ứng phó:
- NHNN tăng lãi suất để hút tiền ra khỏi lưu thông
- Chính phủ cắt giảm chi tiêu công
- Kiểm soát khả năng cung cấp tiền (M2)`,
    lesson_excerpt: 'Lạm phát cao buộc NHNN phải tăng lãi suất, ảnh hưởng đến cả kinh tế.',
    source_citation: 'Mankiw, N.G. (2019). Principles of Economics',
    unlocked_by_rule: 'CR_003',
    quiz_question: 'Lạm phát cao 8% hàng năm sẽ ảnh hưởng như thế nào?',
    quiz_options: [
      'Tiết kiệm tăng vì lãi suất cao',
      'Đồng tiền mất giá, sức mua giảm',
      'Doanh nghiệp lợi nhuận tăng',
      'Tất cả đều đúng'
    ],
    quiz_correct_index: 1,
    estimated_read_time: 4,
  },
  {
    id: 'KC_PEAD_ANOMALY',
    title: 'Hiện tượng PEAD (Post-Earnings Announcement Drift)',
    category: 'investing',
    difficulty: 4,
    content: `PEAD là hiện tượng giá cổ phiếu tiếp tục tăng hoặc giảm sau khi công ty công bố kết quả kinh doanh, chứ không phản ứng ngay lập tức.

Nguyên nhân:
- Thị trường không xử lý thông tin ngay (inefficiency)
- Nhà đầu tư cần thời gian phân tích
- Một số nhà đầu tư bị "neo" (anchoring bias)

Chiến lược khai thác:
- Mua cổ phiếu khi EPS vượt kỳ vọng (trước khi thị trường phản ứng)
- Bán cổ phiếu khi EPS thua kỳ vọng

Rủi ro: Thị trường ngày càng hiệu quả, PEAD suy yếu.`,
    lesson_excerpt: 'Cơ hội kiếm lợi nhuận từ sự chậm trễ trong xử lý thông tin của thị trường.',
    source_citation: 'Barbaris, N. & Thaler, R. (2003). A Survey of Behavioral Finance',
    unlocked_by_rule: 'CR_051',
    quiz_question: 'PEAD xảy ra vì lý do nào?',
    quiz_options: [
      'Quy luật cung cầu thông thường',
      'Thị trường mất thời gian để xử lý thông tin mới',
      'Giá cổ phiếu luôn đúng',
      'Không ai biết nguyên nhân'
    ],
    quiz_correct_index: 1,
    estimated_read_time: 6,
  },
  {
    id: 'KC_LOSS_AVERSION',
    title: 'Bias mất mát (Loss Aversion)',
    category: 'psychology',
    difficulty: 3,
    content: `Loss aversion là tâm lý sinh học: con người sợ mất mát gấp ~2 lần so với vui sướng khi có lợi.

Ứng dụng trong đầu tư:
- Nhà đầu tư cầm cố cổ phiếu dã mất quá lâu (hoping for recovery)
- Bán quá sớm khi lợi nhuận (khóa lợi nhuận)
- Tỷ lệ lỗ/lợi không cân bằng với xác suất

Cách khắc phục:
- Lập kế hoạch stop-loss trước khi mua
- Theo dõi các vị thế lỗ thường xuyên
- Tách cảm xúc khỏi quyết định tài chính`,
    lesson_excerpt: 'Sợ mất mát là bản năng sinh học, nhưng nó tốn kém trong đầu tư.',
    source_citation: 'Kahneman, D. & Tversky, A. (1979). Prospect Theory',
    unlocked_by_rule: 'CR_131',
    quiz_question: 'Loss aversion trong đầu tư khiến nhà đầu tư có xu hướng:',
    quiz_options: [
      'Cầm cố cổ phiếu lỗ quá lâu',
      'Bán quá sớm khi có lợi',
      'Không mở vị thế mới',
      'Tất cả đều đúng'
    ],
    quiz_correct_index: 3,
    estimated_read_time: 5,
  },
  {
    id: 'KC_MSCI_UPGRADE',
    title: 'Hiệu ứng MSCI Index Upgrade',
    category: 'investing',
    difficulty: 3,
    content: `MSCI Index Upgrade xảy ra khi một quốc gia được nâng hạng từ "Frontier Market" lên "Emerging Market".

Tác động tích cực:
- Quỹ ETF phải mua cổ phiếu Việt Nam (flow tiền lớn)
- Tỷ lệ P/E tăng (định giá tăng)
- Giai đoạn tăng mạnh trước khi event (anticipation)
- Sau nâng hạng, có thể có giai đoạn điều chỉnh (sell the news)

Lịch sử Việt Nam:
- Năm 2023: Nâng hạng từ Frontier → Emerging (Market tăng 20% trong năm)`,
    lesson_excerpt: 'Sự kiện nâng hạng index có tác động kinh tế rất lớn đến giá cổ phiếu.',
    source_citation: 'Kaustia, M. & Rnonen, M. (2008). Index Inclusion Effect',
    unlocked_by_rule: 'CR_161',
    estimated_read_time: 4,
  },
];

const LEARNING_PATHS: LearningPath[] = [
  {
    name: 'Foundations of Investing',
    description: 'Learn the basics of stock market investing',
    cards: ['KC_DCF_BASICS', 'KC_PEAD_ANOMALY'],
    progress: 0,
  },
  {
    name: 'Macroeconomics Essentials',
    description: 'Understand how macroeconomic factors affect markets',
    cards: ['KC_INFLATION_IMPACT'],
    progress: 0,
  },
  {
    name: 'Behavioral Finance',
    description: 'Master the psychology of investing',
    cards: ['KC_LOSS_AVERSION'],
    progress: 0,
  },
  {
    name: 'Vietnam Market Opportunities',
    description: 'Strategies specific to the Vietnamese market',
    cards: ['KC_MSCI_UPGRADE'],
    progress: 0,
  },
];

export const useKnowledgeCardStore = create<KnowledgeCardStore>()(
  persist(
    (set, get) => ({
      allCards: KNOWLEDGE_CARDS,
      unlockedCards: [],
      learningPaths: LEARNING_PATHS,
      currentLearningPath: undefined,

      getCard: (id: string) => {
        return get().allCards.find((c) => c.id === id);
      },

      unlockCard: (cardId: string, reason: 'rule_trigger' | 'milestone' | 'manual') => {
        const state = get();
        if (state.isCardUnlocked(cardId)) return; // Already unlocked

        const card = state.getCard(cardId);
        if (!card) return;

        const newUnlockedCard: UnlockedCard = {
          cardId,
          unlockedAt: new Date(),
          quiz_attempted: false,
          quiz_passed: false,
          quiz_attempts: 0,
        };

        set({
          unlockedCards: [...state.unlockedCards, newUnlockedCard],
        });

        console.log(`[KnowledgeCardStore] Unlocked ${card.title} (reason: ${reason})`);
      },

      isCardUnlocked: (cardId: string) => {
        return get().unlockedCards.some((uc) => uc.cardId === cardId);
      },

      getUnlockedCard: (cardId: string) => {
        return get().unlockedCards.find((uc) => uc.cardId === cardId);
      },

      markQuizAttempted: (cardId: string, passed: boolean) => {
        const state = get();
        const unlockedCard = state.getUnlockedCard(cardId);

        if (!unlockedCard) return;

        set({
          unlockedCards: state.unlockedCards.map((uc) =>
            uc.cardId === cardId
              ? {
                  ...uc,
                  quiz_attempted: true,
                  quiz_passed: passed,
                  quiz_attempts: uc.quiz_attempts + 1,
                }
              : uc
          ),
        });
      },

      getCardsByCategory: (category: string) => {
        return get().allCards.filter((c) => c.category === category);
      },

      getUnlockedCount: () => get().unlockedCards.length,

      getTotalCount: () => get().allCards.length,

      initializeLearningPaths: () => {
        // Calculate progress for each path
        const state = get();
        const updatedPaths = state.learningPaths.map((path) => {
          const completedCards = path.cards.filter((cardId) => state.isCardUnlocked(cardId)).length;
          return {
            ...path,
            progress: (completedCards / path.cards.length) * 100,
          };
        });
        set({ learningPaths: updatedPaths });
      },

      progressLearningPath: (pathId: string) => {
        const state = get();
        const path = state.learningPaths.find((p) => p.name === pathId);
        if (!path) return 0;

        const completedCards = path.cards.filter((cardId) => state.isCardUnlocked(cardId)).length;
        return (completedCards / path.cards.length) * 100;
      },
    }),
    {
      name: 'knowledge-card-store',
    }
  )
);

export { KNOWLEDGE_CARDS, LEARNING_PATHS };
