import React, { useState } from 'react';
import { useGameStore } from '../store/useGameStore';
import { GraduationCap, BookOpen, Sparkles, CheckCircle, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface KnowledgeItem {
  id: string;
  title: string;
  group: string;
  source: string;
  excerpt: string;
  citation: string;
}

const KNOWLEDGE_ITEMS: KnowledgeItem[] = [
  {
    id: 'KC_DCF_BASICS',
    title: 'Học thuyết Dòng Tiền Chiết Khấu (DCF)',
    group: 'VĨ MÔ & TIỀN TỆ',
    source: 'Lý thuyết định giá tài sản — Costis Skiadas (Kellogg School)',
    excerpt: 'Khi lãi suất tăng, tỷ giá chiết khấu r tăng. Dẫn đến giá trị hiện tại của dòng tiền tương lai giảm sút mạnh mẽ. Cổ phiếu tăng trưởng nhạy cảm hơn cổ phiếu giá trị trong kịch bản này.',
    citation: 'Skiadas, C. — Asset Pricing Theory, Chương 3.'
  },
  {
    id: 'KC_CONSUMER_BEHAVIOR_001',
    title: 'Hành Vi Tiêu Dùng Thực Chứng',
    group: 'VĨ MÔ & TIỀN TỆ',
    source: 'Kinh tế học vi mô — ĐH MIT OpenCourseWare 14.01',
    excerpt: 'Khi lạm phát vượt ngưỡng tâm lý 5%, sức mua sắm của hộ gia đình giảm co thắt phi tuyến. Người tiêu dùng hạn chế chi tiêu tùy ý và tích lũy hàng hóa thiết yếu.',
    citation: 'MIT 14.01 Principles of Microeconomics, Lecture 8.'
  },
  {
    id: 'KC_EXCHANGE_RATE_BASICS',
    title: 'Cơ Chế Truyền Dẫn Tỷ Giá Hối Đoái',
    group: 'VĨ MÔ & TIỀN TỆ',
    source: 'Kinh tế học tiền tệ — Harvard Kennedy School',
    excerpt: 'Tỷ giá tăng đẩy mạnh doanh thu VND của đơn vị xuất khẩu nhờ thu về ngoại tệ mạnh USD, nhưng bóp nghẹt biên lợi nhuận của doanh nghiệp phụ thuộc nhập khẩu nguyên liệu.',
    citation: 'Harvard Kennedy School — Monetary Economics, Module 4.'
  },
  {
    id: 'KC_GLOBAL_MACRO_001',
    title: 'Hiệu Ứng Rút Ròng Capital Flight',
    group: 'VĨ MÔ & TIỀN TỆ',
    source: 'Báo cáo SSI Research — Chiến lược vĩ mô',
    excerpt: 'Chênh lệch lãi suất vĩ mô (Fed vs NHNN) kích hoạt xu hướng tháo chạy của dòng tiền ngoại khỏi EM. Khối ngoại bán ròng mã cổ phiếu dẫn dắt chỉ số.',
    citation: 'SSI Research — Chiến lược đầu tư vĩ mô.'
  },
  {
    id: 'KC_EXPECTATION_THEORY',
    title: 'Thuyết Kỳ Vọng Thị Trường',
    group: 'VĨ MÔ & TIỀN TỆ',
    source: 'HDCapital — TTCK Việt Nam vĩ mô',
    excerpt: 'Thị trường phản ánh kỳ vọng của tương lai, chứ không phản ánh kết quả tuyệt đối của hiện tại. Sự bất ngờ (Earnings Surprise) là động lực đẩy định giá.',
    citation: 'HDCapital Research — TTCK Việt Nam.'
  },
  {
    id: 'KC_MONETARY_POLICY_TRANSMISSION',
    title: 'Cơ Chế Truyền Dẫn Tiền Tệ',
    group: 'VĨ MÔ & TIỀN TỆ',
    source: 'Giáo trình tiền tệ — ĐH Cambridge',
    excerpt: 'NHNN nới lỏng chính sách tiền tệ bằng cách hạ lãi suất cơ bản, bơm dòng tiền M2 dồi dào vào liên ngân hàng, tạo động lực hạ lãi vay thương mại kích thích sản xuất.',
    citation: 'Cambridge Economics — Monetary Economics, Chương 7.'
  },
  {
    id: 'KC_GEOPOLITICAL_RISK',
    title: 'Địa Chính Trị & Phòng Vệ Tài Sản SJC',
    group: 'VĨ MÔ & TIỀN TỆ',
    source: 'Nghiên cứu địa chính trị thương mại Việt Nam',
    excerpt: 'Khi bất ổn xảy ra, dòng vốn toàn cầu dịch chuyển sang chế độ Risk-off. Vàng SJC được người dân lựa chọn làm hầm trú ẩn an toàn, đẩy giá vàng tăng phi mã.',
    citation: 'Bậc 4 Curriculum — Địa chính trị & Tác động.'
  },
  {
    id: 'KC_TRADE_BALANCE',
    title: 'Cán Cân Thanh Toán Mundell-Fleming',
    group: 'VĨ MÔ & TIỀN TỆ',
    source: 'Tổng cục Thống kê GSO Việt Nam',
    excerpt: 'Thặng dư thương mại thặng dư FDI bơm dồi dào ngoại hối đi vào dự trữ quốc gia, tạo lực đỡ tự nhiên vững chắc ngăn chặn áp lực phá giá VND.',
    citation: 'GSO Việt Nam — Báo cáo thống kê quốc tế.'
  },
  {
    id: 'KC_COST_PUSH_INFLATION',
    title: 'Lạm Phát Chi Phí Đẩy (Cost-Push)',
    group: 'VĨ MÔ & TIỀN TỆ',
    source: 'Kinh tế vĩ mô nâng cao — ĐH KU Leuven',
    excerpt: 'Giá năng lượng dầu thô tăng cao đẩy chi phí vận tải nội địa và bãi kho logistics toàn chuỗi tăng mạnh, gây ra lạm phát do suy giảm tổng cung.',
    citation: 'KU Leuven — Advanced Macroeconomics.'
  },
  {
    id: 'KC_MINSKY_CYCLE',
    title: 'Chu Kỳ Tín Dụng Minsky Moment',
    group: 'VĨ MÔ & TIỀN TỆ',
    source: 'Nghiên cứu tín dụng bất hảo — Tạp chí Kinh tế Chính trị',
    excerpt: 'Chu kỳ đòn bẩy tích lũy rủi ro phi tuyến. Giai đoạn Speculative & Ponzi dẫn tới sự sụp đổ đột ngột khi dòng tiền rẻ cạn kiệt, gọi là Minsky Moment.',
    citation: 'Journal of Political Economy — Credit Cycles.'
  },
  {
    id: 'KC_PROSPECT_THEORY_CORE',
    title: 'Thuyết Triển Vọng (Prospect Theory)',
    group: 'TÂM LÝ HÀNH VI',
    source: 'Prospect Theory — Kahneman & Tversky',
    excerpt: 'Con người cảm nhận nỗi đau thua lỗ mạnh gấp 2.5 lần niềm vui chiến thắng. Sự ghét bỏ thua lỗ (Loss Aversion) khiến F0 gồng lỗ vô lý trên sàn.',
    citation: 'Kahneman, D. & Tversky, A. — Econometrica, 1979.'
  },
  {
    id: 'KC_HOT_HAND_FALLACY',
    title: 'Hội Chứng Tự Tin Thái Quá (Hot Hand)',
    group: 'TÂM LÝ HÀNH VI',
    source: 'Behavioral Economics — Richard Thaler',
    excerpt: 'Hiệu ứng Overconfidence khiến nhà đầu tư nhầm tưởng chuỗi thắng ngẫu nhiên là năng lực cá nhân vượt trội, dẫn tới gia tăng đòn bẩy quá độ ở vùng đỉnh.',
    citation: 'Thaler, R. — Misbehaving: The Making of Behavioral Economics.'
  },
  {
    id: 'KC_HERDING_BEHAVIOR',
    title: 'Hành Vi Bầy Đàn & FOMO Thị Trường',
    group: 'TÂM LÝ HÀNH VI',
    source: 'Tâm lý học hành vi — PhD Marketing NYU',
    excerpt: 'Nhà đầu tư bỏ qua phân tích cơ bản định lượng cá nhân để chạy theo số đông vô thức, khuếch đại tâm lý FOMO kiến tạo các bong bóng tài sản dễ vỡ.',
    citation: 'NYU Stern — Behavioral Finance PhD Lecture.'
  },
];

export const KnowledgeMap: React.FC = () => {
  const { state } = useGameStore();
  const unlockedIds = state.player.knowledge_unlocked;
  const [selectedCard, setSelectedCard] = useState<KnowledgeItem | null>(null);

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Title block */}
      <div className="bg-viet-dark-card border border-viet-dark-border rounded-xl p-5 flex items-center justify-between shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
        <div>
          <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-1.5">
            <GraduationCap className="w-5 h-5 text-viet-yellow" /> Thiên Hà Tri Thức Kinh Tế (Academic Library)
          </h3>
          <p className="text-[11px] text-zinc-500 mt-0.5">
            Mở khóa các học thuyết kinh tế vĩ mô, tài chính doanh nghiệp niêm yết niêm yết từ 169 nguồn lý thuyết hàn lâm.
          </p>
        </div>
        <div className="text-right shrink-0">
          <span className="text-xs font-mono text-zinc-400">Đã mở khóa:</span>
          <span className="text-sm font-black font-mono text-viet-yellow block">
            {unlockedIds.length} / {KNOWLEDGE_ITEMS.length + 1}
          </span>
        </div>
      </div>

      {/* Grid of Nodes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {KNOWLEDGE_ITEMS.map((item) => {
          const isUnlocked = unlockedIds.includes(item.id);

          return (
            <div
              key={item.id}
              onClick={() => isUnlocked && setSelectedCard(item)}
              className={`p-4 rounded-xl border text-left transition-all ${
                isUnlocked
                  ? 'bg-viet-dark-card border-viet-dark-border hover:border-viet-yellow/50 hover:shadow-[0_4px_16px_rgba(255,208,0,0.06)] cursor-pointer'
                  : 'bg-zinc-950/40 border-zinc-900/60 opacity-65 select-none'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[9px] font-bold px-2 py-0.5 rounded border ${
                  item.group === 'TÂM LÝ HÀNH VI' 
                    ? 'bg-viet-yellow-dark/15 border-viet-yellow/20 text-viet-yellow'
                    : 'bg-viet-red-dark/15 border-viet-red/20 text-viet-red'
                }`}>
                  {item.group}
                </span>
                {isUnlocked ? (
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-zinc-600" />
                )}
              </div>
              <h4 className={`text-xs font-bold ${isUnlocked ? 'text-zinc-200' : 'text-zinc-500'}`}>
                {item.title}
              </h4>
              <p className="text-[10px] text-zinc-500 mt-1.5 truncate">
                {isUnlocked ? item.excerpt : 'Chưa được kích hoạt vĩ mô.'}
              </p>
              {isUnlocked && (
                <div className="text-[9px] text-viet-yellow/70 font-mono mt-3.5 text-right flex items-center justify-end gap-1">
                  <BookOpen className="w-3 h-3" /> Chi tiết học thuyết →
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Unlocked Card Popup Detail */}
      <AnimatePresence>
        {selectedCard && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-viet-dark-card border border-viet-dark-border rounded-xl p-6 w-full max-w-lg shadow-[0_0_40px_rgba(255,208,0,0.1)] relative"
            >
              <button
                onClick={() => setSelectedCard(null)}
                className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-300 font-mono text-sm"
              >
                ✕ Đóng
              </button>

              <div className="flex items-center gap-1.5 mb-3">
                <Sparkles className="w-4 h-4 text-viet-yellow" />
                <span className="text-[10px] font-mono text-viet-yellow font-bold uppercase tracking-wider">
                  {selectedCard.group} · {selectedCard.id}
                </span>
              </div>

              <h3 className="text-sm font-bold text-zinc-100 mb-4">{selectedCard.title}</h3>

              <div className="bg-black/40 border border-viet-dark-border rounded-lg p-4 mb-4">
                <p className="text-xs text-zinc-300 leading-relaxed font-sans mb-3">
                  "{selectedCard.excerpt}"
                </p>
                <div className="text-[10px] text-zinc-500 font-mono text-right">
                  Nguồn: {selectedCard.source}
                </div>
              </div>

              <div className="border-t border-viet-dark-border pt-3.5 flex items-center justify-between text-[11px] text-zinc-400">
                <span>Trích dẫn khoa học:</span>
                <span className="font-mono text-viet-yellow font-bold">{selectedCard.citation}</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
export default KnowledgeMap;
