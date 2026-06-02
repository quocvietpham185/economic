import type { CausalRule } from '../types';

export const CAUSAL_RULES: CausalRule[] = [
  {
    id: 'CR_001',
    name: 'Lãi suất tăng → Định giá cổ phiếu giảm',
    source: 'Lý thuyết định giá tài sản — Costis Skiadas (Kellogg School)',
    group: 'VĨ MÔ & TIỀN TỆ',
    player_level_required: 0,
    knowledge_card_reward: 'KC_DCF_BASICS',
    trigger_conditions: [
      {
        field: 'macro.policy_rate',
        operator: 'INCREASE',
        threshold: 0.25,
      },
    ],
    effects: [
      {
        target: 'macro.vnindex',
        change: 'DECREASE',
        formula: '-(rate_increase / 1) * 3',
        description: 'Mỗi 1% lãi suất tăng → VN-Index giảm ~3% P/E định giá.',
      },
      {
        target: 'business.loan_cost',
        change: 'INCREASE',
        formula: '+(rate_increase * 1.5)',
        description: 'Chi phí vay vốn doanh nghiệp tăng gấp 1.5x mức tăng cơ bản.',
      },
      {
        target: 'business.transport_cost',
        change: 'INCREASE',
        formula: '+(rate_increase * 0.8)',
        description: 'Chi phí nhập hàng tín dụng tăng nhẹ do lãi suất.',
      },
      {
        target: 'macro.market_sentiment',
        change: 'SHIFT_TOWARD_BEAR',
        description: 'Tâm lý thị trường chuyển dịch sang thận trọng (Bearish).',
      },
    ],
    magnitude_modifiers: [
      {
        if: 'macro.inflation_rate > 5',
        multiply: 1.5,
      },
      {
        if: "macro.market_sentiment == 'bull'",
        multiply: 0.7,
      },
    ],
    cascade_rules: ['CR_003', 'CR_060'],
    lesson_excerpt:
      'Khi lãi suất phi rủi ro (r) tăng, mẫu số trong công thức dòng tiền chiết khấu (DCF) tăng, kéo giá trị hiện tại của dòng tiền tương lai xuống. Đây là lý do cổ phiếu tăng trưởng (growth stocks) nhạy cảm hơn với lãi suất so với cổ phiếu giá trị.',
    lesson_source_citation:
      'Skiadas, C. — Asset Pricing Theory (Kellogg School), Chương 3: Stochastic Discount Factor',
  },
  {
    id: 'CR_002',
    name: 'Lạm phát cao → Sức mua giảm → Cầu tiêu dùng co',
    source: 'Kinh tế học vi mô — ĐH MIT OpenCourseWare 14.01',
    group: 'VĨ MÔ & TIỀN TỆ',
    player_level_required: 0,
    knowledge_card_reward: 'KC_CONSUMER_BEHAVIOR_001',
    trigger_conditions: [
      {
        field: 'macro.inflation_rate',
        operator: 'GREATER_THAN',
        threshold: 5.0,
      },
    ],
    effects: [
      {
        target: 'business.customer_spending_index',
        change: 'DECREASE',
        formula: '-(inflation - 5) * 4',
        description: 'Mỗi 1% lạm phát trên 5% → Cầu tiêu dùng thực tế giảm 4%.',
      },
      {
        target: 'macro.vnindex',
        change: 'DECREASE',
        formula: '-(inflation - 5) * 2.5',
      },
    ],
    cascade_rules: ['CR_001'],
    lesson_excerpt:
      'Khi lạm phát vượt ngưỡng tâm lý 5%, hành vi tiêu dùng thay đổi phi tuyến: người dân bắt đầu trì hoãn mua sắm các sản phẩm xa xỉ (discretionary spending) và tập trung tích trữ hàng hóa thiết yếu, tạo ra phân kỳ mạnh giữa các ngành.',
    lesson_source_citation: 'MIT 14.01 Principles of Microeconomics, Lecture 8: Consumer Theory',
  },
  {
    id: 'CR_003',
    name: 'VND mất giá → Con dao hai lưỡi xuất nhập khẩu',
    source: 'Kinh tế học tiền tệ — Harvard Kennedy School',
    group: 'VĨ MÔ & TIỀN TỆ',
    player_level_required: 1,
    knowledge_card_reward: 'KC_EXCHANGE_RATE_BASICS',
    trigger_conditions: [
      {
        field: 'macro.usd_vnd',
        operator: 'INCREASE',
        threshold: 500,
      },
    ],
    effects: [
      {
        target: 'business.export_revenue',
        change: 'INCREASE',
        formula: '+((usd_change / 23000) * 100)',
        description: 'Doanh nghiệp hướng xuất khẩu tăng doanh thu khi quy đổi VND.',
      },
      {
        target: 'business.import_cost',
        change: 'INCREASE',
        formula: '+((usd_change / 23000) * 100)',
        description: 'Chi phí mua nguyên liệu nhập khẩu tăng trực tiếp theo tỷ giá.',
      },
    ],
    cascade_rules: ['CR_002'],
    lesson_excerpt:
      'Tỷ giá hối đoái là con dao hai lưỡi. Với Việt Nam — nền kinh tế xuất khẩu lớn nhưng nhập khẩu nguyên vật liệu đầu vào cao — tác động tỷ giá phụ thuộc vào cấu trúc chuỗi cung ứng cụ thể của từng ngành và từng doanh nghiệp.',
    lesson_source_citation:
      'Harvard Kennedy School — Monetary Economics for Developing Economies, Module 4: Exchange Rate Regimes',
  },
  {
    id: 'CR_004',
    name: 'Fed tăng lãi suất → Rút ròng vốn ngoại (Capital Flight)',
    source: 'Báo cáo SSI Research — Chiến lược đầu tư 2026',
    group: 'VĨ MÔ & TIỀN TỆ',
    player_level_required: 1,
    knowledge_card_reward: 'KC_GLOBAL_MACRO_001',
    trigger_conditions: [
      {
        field: 'macro.policy_rate', // Fed rate proxy in engine
        operator: 'INCREASE',
        threshold: 0.25,
      },
    ],
    effects: [
      {
        target: 'macro.vnindex',
        change: 'DECREASE',
        formula: '-2.5',
        description: 'Khối ngoại bán ròng tài sản rủi ro tại thị trường mới nổi như Việt Nam.',
      },
      {
        target: 'macro.usd_vnd',
        change: 'INCREASE',
        formula: '+150',
        description: 'Dòng vốn rút ròng đẩy cầu USD tăng cao, gây áp lực mất giá nội tệ VND.',
      },
      {
        target: 'macro.fdi_flow',
        change: 'SHIFT_TO_OUTFLOW',
      },
    ],
    cascade_rules: ['CR_003', 'CR_001'],
    lesson_excerpt:
      'Khi Cục Dự trữ Liên bang Mỹ (Fed) tăng lãi suất, các tài sản neo bằng USD trở nên hấp dẫn hơn. Dòng vốn đầu tư gián tiếp rút khỏi các thị trường mới nổi (EM) để quay lại Mỹ, tạo áp lực kép: VNIndex giảm điểm và tỷ giá USD/VND căng thẳng.',
    lesson_source_citation:
      'SSI Research — Khởi đầu của khát vọng: Chiến lược đầu tư 2026, Phần 2: Rủi ro vĩ mô toàn cầu',
  },
  {
    id: 'CR_005',
    name: 'GDP vượt kỳ vọng → Thị trường bùng nổ',
    source: 'HDCapital — Hai chu kỳ song hành nhưng không trùng khớp',
    group: 'VĨ MÔ & TIỀN TỆ',
    player_level_required: 0,
    knowledge_card_reward: 'KC_EXPECTATION_THEORY',
    trigger_conditions: [
      {
        field: 'macro.gdp_growth',
        operator: 'GREATER_THAN',
        threshold: 6.5,
      },
    ],
    effects: [
      {
        target: 'macro.market_sentiment',
        change: 'SHIFT_TOWARD_BULL',
      },
      {
        target: 'macro.vnindex',
        change: 'INCREASE',
        formula: '+4',
        description: 'Kinh tế vĩ mô khỏe mạnh thu hút dòng tiền cá nhân và tổ chức quay lại chứng khoán.',
      },
      {
        target: 'business.customer_spending_index',
        change: 'INCREASE',
        formula: '+5',
      },
    ],
    lesson_excerpt:
      'Thị trường chứng khoán là phong vũ biểu của nền kinh tế, phản ứng mạnh mẽ với kỳ vọng tăng trưởng. GDP tăng trưởng tốt chứng tỏ khả năng sinh lời của các doanh nghiệp niêm yết đang cải thiện.',
    lesson_source_citation:
      'HDCapital Research — TTCK Việt Nam bước vào chu kỳ tăng trưởng mới, 2025',
  },
  {
    id: 'CR_006',
    name: 'NHNN nới lỏng tiền tệ → Bơm dòng thanh khoản',
    source: 'Giáo trình kinh tế tiền tệ — Trường KT-QTKD ĐH Cambridge',
    group: 'VĨ MÔ & TIỀN TỆ',
    player_level_required: 0,
    knowledge_card_reward: 'KC_MONETARY_POLICY_TRANSMISSION',
    trigger_conditions: [
      {
        field: 'macro.policy_rate',
        operator: 'DECREASE',
        threshold: 0.25,
      },
    ],
    effects: [
      {
        target: 'macro.vnindex',
        change: 'INCREASE',
        formula: '+3.5',
      },
      {
        target: 'macro.liquidity_condition',
        change: 'SHIFT_TOWARD_BULL', // Using dynamic shifts
      },
      {
        target: 'business.loan_cost',
        change: 'DECREASE',
        formula: '-(rate_decrease * 1.2)',
      },
    ],
    cascade_rules: ['CR_005'],
    lesson_excerpt:
      'Chính sách tiền tệ nới lỏng làm tăng cung tiền rộng M2, hạ lãi suất liên ngân hàng và lãi suất cho vay thương mại. Dòng tiền nhàn rỗi dịch chuyển từ gửi tiết kiệm sang các kênh đầu tư hiệu quả hơn như cổ phiếu.',
    lesson_source_citation:
      'Cambridge Economics — Monetary Economics, Chapter 7: Transmission Mechanism of Monetary Policy',
  },
  {
    id: 'CR_007',
    name: 'Căng thẳng địa chính trị → Trú ẩn an toàn (Risk-off)',
    source: 'Nghiên cứu địa chính trị & tác động thương mại Việt Nam',
    group: 'VĨ MÔ & TIỀN TỆ',
    player_level_required: 1,
    knowledge_card_reward: 'KC_GEOPOLITICAL_RISK',
    trigger_conditions: [
      {
        field: 'macro.market_sentiment',
        operator: 'CHANGE_TO',
        value: 'bear',
      },
    ],
    effects: [
      {
        target: 'macro.gold_sjc',
        change: 'INCREASE',
        formula: '+8',
        description: 'Giá vàng SJC tăng vọt do tâm lý phòng vệ tài sản của người dân.',
      },
      {
        target: 'macro.vnindex',
        change: 'DECREASE',
        formula: '-4',
      },
    ],
    lesson_excerpt:
      'Trong các giai đoạn bất ổn địa chính trị lớn, nhà đầu tư toàn cầu có xu hướng tháo chạy khỏi tài sản rủi ro (cổ phiếu, coin) và chuyển dịch sang các tài sản trú ẩn truyền thống như USD và vàng.',
    lesson_source_citation: 'Bậc 4 Curriculum — Địa chính trị & Tác động thương mại Việt Nam',
  },
  {
    id: 'CR_008',
    name: 'Thặng dư thương mại tăng → Nâng đỡ tỷ giá',
    source: 'Tổng cục Thống kê GSO Việt Nam',
    group: 'VĨ MÔ & TIỀN TỆ',
    player_level_required: 1,
    knowledge_card_reward: 'KC_TRADE_BALANCE',
    trigger_conditions: [
      {
        field: 'macro.fdi_flow',
        operator: 'CHANGE_TO',
        value: 'inflow',
      },
    ],
    effects: [
      {
        target: 'macro.usd_vnd',
        change: 'DECREASE_PRESSURE',
        formula: '-200',
        description: 'Dòng ngoại tệ từ xuất khẩu dồi dào giải tỏa áp lực tỷ giá căng thẳng.',
      },
    ],
    lesson_excerpt:
      'Thặng dư thương mại bền vững tích lũy dòng tiền USD thực tế đi vào nền kinh tế, hỗ trợ Ngân hàng Nhà nước duy trì và củng cố dự trữ ngoại hối quốc gia, bảo vệ giá trị đồng nội tệ.',
    lesson_source_citation:
      'GSO Việt Nam — Báo cáo thống kê thương mại quốc tế & Mô hình Mundell-Fleming',
  },
  {
    id: 'CR_009',
    name: 'Giá dầu thế giới tăng → Lạm phát chi phí đẩy',
    source: 'Kinh tế học vĩ mô — ĐH KU Leuven Reading List',
    group: 'VĨ MÔ & TIỀN TỆ',
    player_level_required: 1,
    knowledge_card_reward: 'KC_COST_PUSH_INFLATION',
    trigger_conditions: [
      {
        field: 'macro.inflation_rate',
        operator: 'INCREASE',
        threshold: 0.5,
      },
    ],
    effects: [
      {
        target: 'business.transport_cost',
        change: 'INCREASE',
        formula: '+8',
        description: 'Giá nhiên liệu đầu vào đẩy chi phí vận tải toàn chuỗi tăng mạnh.',
      },
      {
        target: 'business.logistics_cost',
        change: 'INCREASE',
        formula: '+10',
      },
    ],
    cascade_rules: ['CR_002'],
    lesson_excerpt:
      'Lạm phát chi phí đẩy (cost-push inflation) xảy ra khi giá nguyên vật liệu thiết yếu tăng cao làm tăng tổng chi phí sản xuất của nền kinh tế. Dạng lạm phát này khó xử lý vì thắt chặt tiền tệ có thể bóp nghẹt tăng trưởng trong khi chi phí vẫn ở mức cao.',
    lesson_source_citation: 'KU Leuven — Advanced Macroeconomics Reading List, Oil Shocks & Stagflation',
  },
  {
    id: 'CR_010',
    name: 'Tín dụng tăng trưởng nóng → Rủi ro bong bóng tài sản',
    source: 'Nghiên cứu bất hảo thị trường tín dụng — Tạp chí Kinh tế Chính trị',
    group: 'VĨ MÔ & TIỀN TỆ',
    player_level_required: 2,
    knowledge_card_reward: 'KC_MINSKY_CYCLE',
    trigger_conditions: [
      {
        field: 'macro.inflation_rate',
        operator: 'INCREASE',
        threshold: 1.0,
      },
    ],
    effects: [
      {
        target: 'macro.vnindex',
        change: 'INCREASE',
        formula: '+6',
        description: 'Đòn bẩy tài chính rẻ đẩy nhanh dòng tiền speculative vào sàn giao dịch.',
      },
    ],
    cascade_rules: ['CR_060'],
    lesson_excerpt:
      'Hyman Minsky mô tả chu kỳ tín dụng qua 3 giai đoạn: Hedge (vay trả được gốc lẫn lãi), Speculative (vay chỉ trả được lãi), và Ponzi (phải liên tục vay mới hoặc bán tài sản tăng giá để duy trì). Hệ thống tài chính tích lũy rủi ro phi tuyến trong giai đoạn Ponzi.',
    lesson_source_citation:
      'Journal of Political Economy — Financial Market Imperfections, Credit Cycles (Minsky Moment)',
  },

  // NHÓM 2: TÀI CHÍNH & ĐẦU TƯ (Rules CR_051 → CR_100)
  {
    id: 'CR_051',
    name: 'Báo cáo lợi nhuận vượt kỳ vọng → Drift giá cổ phiếu',
    source: 'Empirical Asset Pricing — PhD Course, Zurich',
    group: 'TÀI CHÍNH ĐẦU TƯ',
    player_level_required: 0,
    knowledge_card_reward: 'KC_PEAD_ANOMALY',
    trigger_conditions: [
      {
        field: 'player.consecutive_wins',
        operator: 'GREATER_THAN',
        threshold: 2,
      },
    ],
    effects: [
      {
        target: 'macro.vnindex',
        change: 'INCREASE',
        formula: '+2',
        description: 'Các kết quả kinh doanh tích cực liên tục nâng giá sàn.',
      },
    ],
    lesson_excerpt:
      'Hiệu ứng drift sau khi công bố kết quả lợi nhuận bất ngờ (Post-Earnings Announcement Drift - PEAD) là một trong những anomaly bền vững nhất trong tài chính thực nghiệm. Giá cổ phiếu có kết quả vượt kỳ vọng tiếp tục tăng từ từ trong nhiều ngày.',
    lesson_source_citation:
      'Zurich PhD — Empirical Asset Pricing, Lecture 4: Return Predictability & PEAD',
  },
  {
    id: 'CR_052',
    name: 'P/E ngành tăng cao bất thường → Cảnh báo bong bóng',
    source: 'Chiến lược Smart Beta → Real Alpha — Vietcap 2026',
    group: 'TÀI CHÍNH ĐẦU TƯ',
    player_level_required: 1,
    knowledge_card_reward: 'KC_PE_MEAN_REVERSION',
    trigger_conditions: [
      {
        field: 'macro.vnindex',
        operator: 'GREATER_THAN',
        threshold: 1400,
      },
    ],
    effects: [
      {
        target: 'macro.market_sentiment',
        change: 'HIGH_WARNING',
        description: 'Định giá toàn thị trường vượt quá giá trị cơ bản lịch sử.',
      },
    ],
    lesson_excerpt:
      'Theo quy luật Mean Reversion (hồi quy về mức trung bình), các mức P/E ngành vượt quá 2 lần độ lệch chuẩn so với lịch sử thường sẽ chịu áp lực sụt giảm 30-50% trong trung hạn.',
    lesson_source_citation:
      'Vietcap Securities — Investment Strategy 2026, Smart Beta & Factor Investing',
  },
  {
    id: 'CR_053',
    name: 'Đường cong lợi suất đảo ngược → Chỉ báo suy thoái',
    source: 'Asset Pricing Theory — Kellogg School (Skiadas)',
    group: 'TÀI CHÍNH ĐẦU TƯ',
    player_level_required: 2,
    knowledge_card_reward: 'KC_YIELD_CURVE',
    trigger_conditions: [
      {
        field: 'macro.policy_rate',
        operator: 'GREATER_THAN',
        threshold: 8.0,
      },
    ],
    effects: [
      {
        target: 'macro.market_sentiment',
        change: 'SHIFT_TOWARD_BEAR',
        description: 'Đường cong lợi suất đảo ngược ngầm báo hiệu rủi ro suy thoái kinh tế.',
      },
    ],
    lesson_excerpt:
      'Đường cong lợi suất đảo ngược xảy ra khi lãi suất trái phiếu chính phủ ngắn hạn cao hơn dài hạn, thể hiện kỳ vọng tiêu cực về nền kinh tế trong tương lai và chu kỳ hạ lãi suất khẩn cấp.',
    lesson_source_citation:
      'Kellogg School — Asset Pricing Theory (Skiadas), Fixed Income & Term Structure',
  },
  {
    id: 'CR_054',
    name: 'Dòng tiền luân chuyển (Rotation) Value vs Growth',
    source: 'Lựa chọn danh mục qua phân vị — Einaudi Institute PhD',
    group: 'TÀI CHÍNH ĐẦU TƯ',
    player_level_required: 2,
    knowledge_card_reward: 'KC_GROWTH_VALUE_ROTATION',
    trigger_conditions: [
      {
        field: 'macro.policy_rate',
        operator: 'INCREASE',
        threshold: 0.5,
      },
    ],
    effects: [
      {
        target: 'macro.market_sentiment',
        change: 'MIXED',
        description: 'Dòng tiền xoay chuyển mạnh mẽ giữa nhóm cổ phiếu nhạy cảm lãi suất.',
      },
    ],
    lesson_excerpt:
      'Cổ phiếu tăng trưởng (Growth) định giá dựa trên kỳ vọng dòng tiền tương lai xa nên cực kỳ nhạy cảm với lãi suất chiết khấu cao. Khi lãi suất tăng, dòng tiền phòng thủ xoay trục sang cổ phiếu giá trị (Value) có PE thấp và cổ tức tiền mặt vững chắc.',
    lesson_source_citation: 'Einaudi Institute PhD — Asset Pricing, Quantile Portfolio Selection',
  },
  {
    id: 'CR_055',
    name: 'Dòng vốn ETF mua ròng mạnh → Đẩy giá nhóm VN30',
    source: 'Vai trò của Index Funds trong giám sát thị trường',
    group: 'TÀI CHÍNH ĐẦU TƯ',
    player_level_required: 1,
    knowledge_card_reward: 'KC_ETF_FLOW_EFFECT',
    trigger_conditions: [
      {
        field: 'macro.fdi_flow',
        operator: 'CHANGE_TO',
        value: 'inflow',
      },
    ],
    effects: [
      {
        target: 'macro.vnindex',
        change: 'INCREASE',
        formula: '+2',
        description: 'Dòng tiền thụ động từ các chứng chỉ quỹ ETF lớn mua gom rổ cổ phiếu trụ.',
      },
    ],
    lesson_excerpt:
      'Xu thế đầu tư thụ động tạo ra "Index Premium": các cổ phiếu thuộc rổ chỉ số lớn như VN30 nhận được dòng tiền mua gom tự động liên tục bất chấp các thay đổi cơ bản ngắn hạn của chính công ty.',
    lesson_source_citation:
      'Journal of Corporate Finance — Index Funds, Passive Investing & Market Supervision',
  },
  {
    id: 'CR_056',
    name: 'Prospect Theory: Cạm bẫy gồng lỗ (Loss Aversion)',
    source: 'Prospect Theory — Kahneman & Tversky (MIT Decision Lab)',
    group: 'TÂM LÝ HÀNH VI',
    player_level_required: 0,
    knowledge_card_reward: 'KC_PROSPECT_THEORY_CORE',
    trigger_conditions: [
      {
        field: 'player.has_stock_at_loss',
        operator: 'TRUE',
      },
    ],
    effects: [
      {
        target: 'player.decision_quality',
        change: 'FLAG_BIAS',
        description: 'Tâm lý ngại đối mặt với khoản lỗ thực tế khiến nhà đầu tư gồng lỗ vô lý.',
      },
    ],
    lesson_excerpt:
      'Kahneman & Tversky (Nobel 2002) chứng minh nỗi đau của một khoản lỗ $100 lớn gấp 2.5 lần niềm vui nhận lại $100 tương đương. Điều này giải thích tại sao nhà đầu tư có xu hướng giữ chặt cổ phiếu lỗ quá lâu (gồng lỗ) nhưng lại bán cổ phiếu lời quá nhanh.',
    lesson_source_citation:
      'MIT Decision Lab — Prospect Theory; Kahneman, D. & Tversky, A. (1979). Prospect Theory. Econometrica',
  },
  {
    id: 'CR_057',
    name: 'Tự tin quá đà sau chuỗi thắng (Overconfidence)',
    source: 'Behavioral Economics — Từ Hạt điều đến Cú hích (Thaler)',
    group: 'TÂM LÝ HÀNH VI',
    player_level_required: 0,
    knowledge_card_reward: 'KC_HOT_HAND_FALLACY',
    trigger_conditions: [
      {
        field: 'player.consecutive_wins',
        operator: 'GREATER_THAN',
        threshold: 3,
      },
    ],
    effects: [
      {
        target: 'player.risk_exposure',
        change: 'AMPLIFY',
        description: 'Gia tăng mức độ rủi ro đòn bẩy hoặc quy mô lệnh một cách bất hợp lý.',
      },
    ],
    lesson_excerpt:
      'Hiệu ứng "Hot Hand Fallacy" khiến nhà đầu tư nhầm tưởng chuỗi thắng ngẫu nhiên của thị trường là do năng lực phân tích vượt trội của bản thân, dẫn đến việc hạ thấp kỷ luật phòng thủ rủi ro.',
    lesson_source_citation:
      'Thaler, R. — Misbehaving: The Making of Behavioral Economics (Nobel 2017), Chương 12',
  },
  {
    id: 'CR_058',
    name: 'Hiệu ứng bầy đàn: F0 đu đỉnh (Herding FOMO)',
    source: 'Tâm lý học hành vi đầu tư — PhD Marketing NYU',
    group: 'TÂM LÝ HÀNH VI',
    player_level_required: 0,
    knowledge_card_reward: 'KC_HERDING_BEHAVIOR',
    trigger_conditions: [
      {
        field: 'macro.vnindex_change_pct',
        operator: 'GREATER_THAN',
        threshold: 2.0,
      },
    ],
    effects: [
      {
        target: 'macro.market_sentiment',
        change: 'SHIFT_TOWARD_BULL',
        description: 'Tâm lý FOMO sợ bỏ lỡ cơ hội đẩy lượng mua ròng của cá nhân tăng vọt.',
      },
    ],
    lesson_excerpt:
      'Hành vi bầy đàn (Herding) xảy ra khi cá nhân bỏ qua các phân tích định lượng độc lập để làm theo đám đông vô thức. Đây là động năng chính tạo ra các bong bóng tài sản và các cú sập đổ dây chuyền tiếp sau.',
    lesson_source_citation:
      'NYU Stern — Behavioral Finance PhD, Lecture: Herding & Informational Cascades',
  },
  {
    id: 'CR_059',
    name: 'Thông báo M&A → Cổ phiếu mục tiêu tăng vọt',
    source: 'M&A và Định giá doanh nghiệp — Bậc 4 Curriculum',
    group: 'TÀI CHÍNH DOANH NGHIỆP',
    player_level_required: 2,
    knowledge_card_reward: 'KC_MA_PREMIUM',
    trigger_conditions: [
      {
        field: 'player.level',
        operator: 'GREATER_THAN',
        threshold: 1,
      },
    ],
    effects: [
      {
        target: 'macro.vnindex',
        change: 'INCREASE',
        formula: '+1',
        description: 'Các deal mua bán sáp nhập tạo động lực định giá lại giá trị doanh nghiệp.',
      },
    ],
    lesson_excerpt:
      'Phần bù kiểm soát (Control Premium) trong các thương vụ M&A trung bình cao hơn giá thị trường 20-30%. Bên thu mua chấp nhận trả đắt hơn vì kỳ vọng sức mạnh hiệp lực (Synergy) về doanh thu hoặc mạng lưới chi phí.',
    lesson_source_citation: 'Bậc 4 Curriculum — M&A & Định giá doanh nghiệp, Module: Synergy Valuation',
  },
  {
    id: 'CR_060',
    name: 'Giải chấp hàng loạt (Margin Call Cascade)',
    source: 'Tài chính hành vi kế toán + Systemic Risk',
    group: 'TÀI CHÍNH ĐẦU TƯ',
    player_level_required: 1,
    knowledge_card_reward: 'KC_MARGIN_RISK',
    trigger_conditions: [
      {
        field: 'macro.vnindex_change_pct',
        operator: 'LESS_THAN',
        threshold: -3.0,
      },
    ],
    effects: [
      {
        target: 'macro.vnindex',
        change: 'DECREASE',
        formula: '-5',
        description: 'Vòng xoáy buộc bán giải chấp từ công ty chứng khoán khuếch đại sâu đà giảm.',
      },
      {
        target: 'macro.market_sentiment',
        change: 'SHIFT_TOWARD_BEAR',
      },
    ],
    lesson_excerpt:
      'Margin Call Cascade là cơ chế tự khuếch đại tiêu cực khét tiếng. Khi giá giảm sâu dưới ngưỡng ký quỹ, hệ thống tự động kích hoạt lệnh bán tháo cưỡng bức (forced selling), làm giảm sâu thêm giá cổ phiếu và kích hoạt thêm đợt call tiếp theo.',
    lesson_source_citation: 'Behavioral Accounting Finance — Systemic Risk & Deleveraging Spirals',
  },

  // NHÓM 3: QUẢN TRỊ & TÀI CHÍNH DOANH NGHIỆP (Rules CR_101 → CR_105)
  {
    id: 'CR_101',
    name: 'Thay đổi nhân sự CEO → Định giá lại doanh nghiệp',
    source: 'Corporate Governance — Berle & Means, Comparative Systems',
    group: 'TÀI CHÍNH DOANH NGHIỆP',
    player_level_required: 2,
    knowledge_card_reward: 'KC_CORPORATE_GOVERNANCE_BASICS',
    trigger_conditions: [
      {
        field: 'player.level',
        operator: 'GREATER_THAN',
        threshold: 2,
      },
    ],
    effects: [
      {
        target: 'business.efficiency_score',
        change: 'INCREASE',
        formula: '+5',
        description: 'Ban lãnh đạo chuyên nghiệp mới tái cấu trúc bộ máy vận hành.',
      },
    ],
    lesson_excerpt:
      'Lý thuyết quản trị doanh nghiệp hiện đại phân tách rõ quyền sở hữu (cổ đông) và quyền kiểm soát (CEO). Một tổng giám đốc xuất sắc có thể kiến tạo giá trị thặng dư to lớn nhờ tối ưu chi phí đại lý.',
    lesson_source_citation:
      'Berle & Means — The Modern Corporation and Private Property; Corporate Control Systems',
  },
  {
    id: 'CR_102',
    name: 'Lên sàn (IPO) → Hiện tượng Underpricing',
    source: 'Phân tích ngành & Cạnh tranh — Corporate Finance PhD',
    group: 'TÀI CHÍNH DOANH NGHIỆP',
    player_level_required: 2,
    knowledge_card_reward: 'KC_IPO_UNDERPRICING',
    trigger_conditions: [
      {
        field: 'player.level',
        operator: 'GREATER_THAN',
        threshold: 1,
      },
    ],
    effects: [
      {
        target: 'macro.vnindex',
        change: 'INCREASE',
        formula: '+1',
        description: 'Hoạt động chào bán lần đầu thu hút dòng tiền F0 tìm kiếm lợi nhuận ngắn hạn.',
      },
    ],
    lesson_excerpt:
      'Hiện tượng "IPO Underpricing" (giá chào bán ngày đầu thấp hơn giá thị trường tự do) là một bí ẩn tài chính lâu đời. Một lý thuyết chính là bất cân xứng thông tin: các bên bảo lãnh phát hành cố ý định giá thấp để bảo đảm thanh khoản thành công.',
    lesson_source_citation: 'John Molson PhD Workshop — Corporate Control & Market Mechanisms',
  },
  {
    id: 'CR_103',
    name: 'Chi phí đại lý tăng vọt (Agency Cost)',
    source: 'Chi phí đại lý và Trách nhiệm xã hội ủy thác',
    group: 'TÀI CHÍNH DOANH NGHIỆP',
    player_level_required: 2,
    knowledge_card_reward: 'KC_AGENCY_THEORY',
    trigger_conditions: [
      {
        field: 'business.efficiency_score',
        operator: 'LESS_THAN',
        threshold: 50,
      },
    ],
    effects: [
      {
        target: 'business.roe',
        change: 'DECREASE',
        formula: '-2',
        description: 'Bộ máy cồng kềnh, CEO tối ưu hóa lợi ích cá nhân hơn là cổ đông.',
      },
    ],
    lesson_excerpt:
      'Lý thuyết Đại lý (Agency Theory) của Jensen & Meckling chỉ ra mâu thuẫn lợi ích cốt lõi giữa ban quản trị và các cổ đông bên ngoài. Khi thiếu vắng các cơ chế giám sát độc lập, ban quản trị có xu hướng tăng chi phí xa xỉ phúc lợi.',
    lesson_source_citation:
      'Jensen & Meckling (1976). Theory of the Firm: Managerial Behavior, Agency Costs and Ownership Structure',
  },
  {
    id: 'CR_104',
    name: 'Gọi vốn vòng Series A → Pha loãng sở hữu (Dilution)',
    source: 'Quản trị tại doanh nghiệp khởi nghiệp — Startup Governance',
    group: 'TÀI CHÍNH DOANH NGHIỆP',
    player_level_required: 2,
    knowledge_card_reward: 'KC_STARTUP_DILUTION',
    trigger_conditions: [
      {
        field: 'player.level',
        operator: 'GREATER_THAN',
        threshold: 2,
      },
    ],
    effects: [
      {
        target: 'business.runway_months',
        change: 'INCREASE',
        formula: '+18',
        description: 'Dòng tiền đầu tư mạo hiểm bổ sung vốn lưu động dồi dào cho startup.',
      },
    ],
    lesson_excerpt:
      'Trong các vòng gọi vốn lớn, nhà sáng lập chấp nhận bị pha loãng tỷ lệ sở hữu để đổi lấy nguồn vốn tăng tốc mở rộng thị trường. Giá trị của một lát bánh nhỏ trong chiếc bánh lớn tốt hơn sở hữu toàn bộ chiếc bánh bé.',
    lesson_source_citation: 'Startup Governance Curriculum — Bậc 3: Venture Capital & Equity Dilution',
  },
  {
    id: 'CR_105',
    name: 'Khủng hoảng truyền thông → Xói mòn thương hiệu',
    source: 'Marketing & Consumer Behavior — ĐH Bocconi MBA',
    group: 'THƯƠNG HIỆU & MARKETING',
    player_level_required: 1,
    knowledge_card_reward: 'KC_BRAND_CRISIS_MGMT',
    trigger_conditions: [
      {
        field: 'business.brand_score',
        operator: 'LESS_THAN',
        threshold: 60,
      },
    ],
    effects: [
      {
        target: 'business.customer_churn',
        change: 'INCREASE',
        formula: '+15',
        description: 'Khách hàng tẩy chay sản phẩm do khủng hoảng chất lượng dịch vụ.',
      },
      {
        target: 'business.revenue',
        change: 'DECREASE',
        formula: '-20',
      },
    ],
    lesson_excerpt:
      'Tài sản thương hiệu (Brand Equity) là năng lực vô hình giúp doanh nghiệp bán sản phẩm với mức chênh lệch giá cao hơn đối thủ. Khủng hoảng truyền thông phá hủy tức thì lòng tin tiêu dùng, đẩy nhanh tỷ lệ rời bỏ.',
    lesson_source_citation: 'Bocconi MBA — Brand Management & Consumer Culture Theory (CCT)',
  },

  // NHÓM 4: TÂM LÝ HỌC & MARKETING (Rules CR_131 → CR_132)
  {
    id: 'CR_131',
    name: 'Hiệu ứng neo quyết định (Anchoring Bias)',
    source: 'Prospect Theory & Anchoring — MIT Decision Lab',
    group: 'TÂM LÝ HÀNH VI',
    player_level_required: 0,
    knowledge_card_reward: 'KC_ANCHORING_BIAS',
    trigger_conditions: [
      {
        field: 'player.has_stock_at_loss',
        operator: 'TRUE',
      },
    ],
    effects: [
      {
        target: 'player.decision_quality',
        change: 'FLAG_BIAS',
        description: 'Người chơi bị neo giữ bởi mức giá mua lịch sử thay vì phân tích triển vọng tương lai.',
      },
    ],
    lesson_excerpt:
      'Neo tâm lý (Anchoring) là lỗi nhận thức khi con người phụ thuộc quá nhiều vào thông tin đầu tiên nhận được (ví dụ giá vốn mua vào) để làm hệ quy chiếu cho tất cả quyết định định giá tiếp theo.',
    lesson_source_citation: 'Kahneman, D. — Thinking, Fast and Slow; MIT Decision Lab Cognitive Biases',
  },
  {
    id: 'CR_132',
    name: 'Ngụy biện chi phí chìm (Sunk Cost Fallacy)',
    source: 'Behavioral Economics — Từ Hạt điều đến Cú hích (Thaler)',
    group: 'TÂM LÝ HÀNH VI',
    player_level_required: 0,
    knowledge_card_reward: 'KC_SUNK_COST_FALLACY',
    trigger_conditions: [
      {
        field: 'player.has_stock_at_loss',
        operator: 'TRUE',
      },
    ],
    effects: [
      {
        target: 'player.decision_quality',
        change: 'FLAG_BIAS',
        description: 'Tiếp tục đổ thêm vốn bình quân giá xuống chỉ vì không muốn chấp nhận mất mát trước đó.',
      },
    ],
    lesson_excerpt:
      'Ngụy biện chi phí chìm mô tả việc con người tiếp tục đầu tư thêm nguồn lực vào một dự án thất bại chỉ vì họ đã bỏ ra quá nhiều công sức/tiền bạc trong quá khứ, bất kể triển vọng tương lai vô cùng tăm tối.',
    lesson_source_citation: 'Richard Thaler — Misbehaving; Kahneman — Thinking Fast and Slow, Part IV',
  },

  // NHÓM 5: VIỆT NAM & THỊ TRƯỜNG ĐỊA PHƯƠNG (Rules CR_161 → CR_163)
  {
    id: 'CR_161',
    name: 'TTCK Việt Nam nâng hạng → Dòng vốn ngoại ồ ạt',
    source: 'Luật Chứng khoán & Lộ trình nâng hạng thị trường — SSI 2026',
    group: 'VIỆT NAM & TTCK',
    player_level_required: 2,
    knowledge_card_reward: 'KC_MARKET_UPGRADE_VN',
    trigger_conditions: [
      {
        field: 'player.level',
        operator: 'GREATER_THAN',
        threshold: 1,
      },
    ],
    effects: [
      {
        target: 'macro.vnindex',
        change: 'INCREASE',
        formula: '+30',
        description: 'Nâng hạng từ Frontier lên Emerging Market kích hoạt dòng tiền ETF toàn cầu tự động.',
      },
      {
        target: 'macro.fdi_flow',
        change: 'INFLOW',
      },
      {
        target: 'macro.usd_vnd',
        change: 'DECREASE_PRESSURE',
        formula: '-500',
      },
    ],
    lesson_excerpt:
      'Khi MSCI hoặc FTSE nâng hạng một thị trường từ Frontier Market lên Emerging Market, các quỹ ETF toàn cầu theo dõi chỉ số đó bắt buộc phải mua vào rổ cổ phiếu của thị trường đó. Ước tính Việt Nam sẽ thu hút 2-5 tỷ USD nếu được nâng hạng.',
    lesson_source_citation:
      'SSI Research — Khởi đầu của khát vọng 2026; Luật Chứng khoán & Lộ trình nâng hạng',
  },
  {
    id: 'CR_163',
    name: 'Mùa vụ Tết Nguyên Đán → Tiêu dùng bùng nổ',
    source: 'Thị trường tiêu dùng Việt Nam — CafeF & VnExpress Economy',
    group: 'VIỆT NAM & TTCK',
    player_level_required: 0,
    knowledge_card_reward: 'KC_TET_ECONOMY',
    trigger_conditions: [
      {
        field: 'player.level',
        operator: 'GREATER_THAN',
        threshold: -1,
      },
    ],
    effects: [
      {
        target: 'business.customer_spending_index',
        change: 'INCREASE',
        formula: '+100',
        description: 'Tiêu dùng cá nhân tăng 50-200% trong 4 tuần trước Tết Nguyên Đán.',
      },
      {
        target: 'macro.vnindex',
        change: 'INCREASE',
        formula: '+5',
      },
      {
        target: 'macro.inflation_rate',
        change: 'INCREASE',
        formula: '+1',
        description: 'Lạm phát tạm thời tăng từ cầu dàn trải và giá hàng hoá nông sản theo mùa.',
      },
    ],
    lesson_excerpt:
      'Tết Nguyên Đán là sự kiện kinh tế lớn nhất Việt Nam hàng năm. Tiêu dùng cá nhân bùng nổ 50-200% trong 4 tuần trước Tết tùy ngành hàng. Hiệu ứng mùa này khác biệt rõ rệt so với các nước phương Tây.',
    lesson_source_citation:
      'CafeF Research — Phân tích chu kỳ tiêu dùng Tết Nguyên Đán 2023-2025',
  },

  // NHÓM 6: CHÍNH SÁCH & THỂ CHẾ (Rules CR_191 → CR_192)
  {
    id: 'CR_191',
    name: 'Quốc hội thông qua luật mới → Tái định hình ngành',
    source: 'Kinh tế thể chế + Vai trò nhà nước — Bậc 1-3',
    group: 'CHÍNH SÁCH & THỂ CHẾ',
    player_level_required: 2,
    knowledge_card_reward: 'KC_INSTITUTIONAL_ECONOMICS',
    trigger_conditions: [
      {
        field: 'player.level',
        operator: 'GREATER_THAN',
        threshold: 2,
      },
    ],
    effects: [
      {
        target: 'macro.market_sentiment',
        change: 'SHIFT_TOWARD_BEAR',
        description: 'Chính sách siết chặt tạo tâm lý lo ngại về chi phí tuân thủ',
      },
      {
        target: 'business.compliance_cost',
        change: 'INCREASE',
        formula: '+10',
      },
    ],
    lesson_excerpt:
      'Douglass North (Nobel Kinh tế 1993) cho rằng thể chế — bao gồm luật pháp, quy định và chuẩn mực xã hội — là nhân tố quyết định tăng trưởng kinh tế dài hạn. Thay đổi luật tạo ra winners và losers trong ngành.',
    lesson_source_citation:
      'North, D. — Institutions, Institutional Change and Economic Performance; Bậc 1-3 Policy Curriculum',
  },
  {
    id: 'CR_192',
    name: 'Chính sách tài khóa mở rộng → Kích thích kinh tế',
    source: 'Chính sách tài khóa — ĐH Rutgers & Harvard Macro',
    group: 'CHÍNH SÁCH & THỂ CHẾ',
    player_level_required: 1,
    knowledge_card_reward: 'KC_FISCAL_MULTIPLIER',
    trigger_conditions: [
      {
        field: 'macro.gdp_growth',
        operator: 'LESS_THAN',
        threshold: 5.0,
      },
    ],
    effects: [
      {
        target: 'macro.gdp_growth',
        change: 'INCREASE',
        formula: '+2',
        description: 'Kích thích tài khóa tăng tốc kinh tế ngắn hạn thông qua nhân số tài khóa 1.2-1.5.',
      },
      {
        target: 'macro.inflation_rate',
        change: 'INCREASE',
        formula: '+0.5',
        description: 'Chi tiêu chính phủ tăng đẩy lạm phát lên sau 2-3 quý.',
      },
      {
        target: 'macro.vnindex',
        change: 'INCREASE',
        formula: '+4',
      },
    ],
    cascade_rules: ['CR_001', 'CR_005'],
    lesson_excerpt:
      'Số nhân tài khóa (fiscal multiplier) đo lường 1 đồng chi ngân sách tạo ra bao nhiêu đồng GDP. Keynes cho rằng > 1; trường phái Ricardian cho rằng ≈ 0. Thực tế Việt Nam nằm giữa, khoảng 0.8-1.5.',
    lesson_source_citation:
      'Rutgers University — Macroeconomics Reading List; Harvard — Fiscal Policy in Developing Economies',
  },
];
