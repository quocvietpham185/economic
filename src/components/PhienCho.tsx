import React from 'react';
import { useGameStore } from '../store/useGameStore';
import { 
  RefreshCw, Briefcase, BarChart2, Zap
} from 'lucide-react';

export const PhienCho: React.FC = () => {
  const { state, startBusiness, runBusinessCycle } = useGameStore();
  const { player, macro } = state;
  const biz = player.business;

  const handleStartBusiness = (type: 'export_oriented' | 'import_oriented' | 'retail') => {
    startBusiness(type);
  };

  const getSymmetryTag = (val: number, inverse = false) => {
    const isPositive = val >= 0;
    const color = isPositive 
      ? (inverse ? 'text-red-500' : 'text-emerald-500') 
      : (inverse ? 'text-emerald-500' : 'text-red-500');

    return (
      <span className={`font-mono font-bold ${color}`}>
        {isPositive ? '+' : ''}{val.toLocaleString('vi-VN')}
      </span>
    );
  };

  // If player hasn't unlocked level 1, block and explain
  if (player.level < 1) {
    return (
      <div className="bg-viet-dark-card border border-viet-dark-border rounded-xl p-8 text-center max-w-xl mx-auto space-y-4 shadow-[0_4px_24px_rgba(0,0,0,0.5)] animate-fade-in-up">
        <div className="w-16 h-16 mx-auto rounded-full bg-viet-red-dark/20 border border-viet-red/30 flex items-center justify-center text-viet-red">
          <Briefcase className="w-8 h-8" />
        </div>
        <h3 className="text-base font-black text-zinc-200 uppercase tracking-wide">
          Bị khóa: Phân Hệ Phiên Chợ
        </h3>
        <p className="text-xs text-zinc-400 leading-relaxed">
          Phân hệ Phiên Chợ khởi lập doanh nghiệp yêu cầu cấp bậc chuyên môn từ **Nhà Phân Tích Cơ Bản (Bậc 1+)** trở lên.
        </p>
        <div className="bg-black/40 border border-viet-dark-border p-3.5 rounded text-[11px] text-zinc-500 text-left space-y-1">
          <span className="font-bold text-viet-yellow uppercase block mb-1">Cách mở khóa:</span>
          <span>1. Giao dịch cổ phiếu thành công trên sàn HOSE để tích lũy XP (+20 XP mỗi lệnh).</span>
          <span>2. Đạt tối thiểu 500 XP để thăng cấp tự động lên Bậc 1.</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      {!biz ? (
        // Business Onboarding Selection
        <div className="bg-viet-dark-card border border-viet-dark-border rounded-xl p-6 shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
          <div className="text-center max-w-xl mx-auto mb-8">
            <h3 className="text-base font-black text-zinc-200 uppercase tracking-wide mb-2">
              Khởi Nghiệp Thực Chiến Việt Nam
            </h3>
            <p className="text-xs text-zinc-400">
              Chọn mô hình kinh doanh phù hợp với cấu trúc tài chính cá nhân. Mỗi quyết định tỷ giá, lạm phát của NHNN sẽ truyền dẫn trực tiếp vào kết quả kinh doanh của bạn.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Box 1: Coffee Export */}
            <div className="bg-zinc-950/80 border border-viet-dark-border hover:border-viet-red/40 rounded-xl p-5 flex flex-col justify-between transition-all">
              <div>
                <span className="inline-flex px-2 py-0.5 rounded bg-viet-red/10 text-viet-red border border-viet-red/20 text-[9px] font-bold uppercase mb-3">
                  Export Coffee Co.
                </span>
                <h4 className="text-sm font-bold text-zinc-100 mb-1">Doanh Nghiệp Xuất Khẩu Cà Phê</h4>
                <p className="text-[11px] text-zinc-500 leading-normal mb-4">
                  Doanh thu bằng ngoại tệ USD. Hưởng lợi cực lớn khi tỷ giá USD/VND tăng (mất giá VND).
                </p>
                <div className="space-y-1.5 text-[10px] text-zinc-400 font-mono border-t border-viet-dark-border pt-3">
                  <div>Đầu ra: 80M VND (Nhạy USD/VND)</div>
                  <div>Nhập khẩu: Ít nhạy tỷ giá</div>
                </div>
              </div>
              <button
                onClick={() => handleStartBusiness('export_oriented')}
                className="w-full mt-6 py-2 rounded-lg bg-viet-red hover:bg-viet-red-hover text-white text-[11px] font-bold uppercase transition-all"
              >
                Thành lập Công ty
              </button>
            </div>

            {/* Box 2: Electronics Import */}
            <div className="bg-zinc-950/80 border border-viet-dark-border hover:border-viet-yellow/40 rounded-xl p-5 flex flex-col justify-between transition-all">
              <div>
                <span className="inline-flex px-2 py-0.5 rounded bg-viet-yellow/10 text-viet-yellow border border-viet-yellow/20 text-[9px] font-bold uppercase mb-3">
                  Tech Import JSC
                </span>
                <h4 className="text-sm font-bold text-zinc-100 mb-1">Doanh Nghiệp Nhập Khẩu Thiết Bị</h4>
                <p className="text-[11px] text-zinc-500 leading-normal mb-4">
                  Phụ thuộc lớn nguồn hàng quốc tế. Bị ảnh hưởng tiêu cực nặng nề khi tỷ giá USD/VND tăng cao.
                </p>
                <div className="space-y-1.5 text-[10px] text-zinc-400 font-mono border-t border-viet-dark-border pt-3">
                  <div>Đầu ra: Thị trường nội địa</div>
                  <div>Nhập khẩu: Cực nhạy USD/VND</div>
                </div>
              </div>
              <button
                onClick={() => handleStartBusiness('import_oriented')}
                className="w-full mt-6 py-2 rounded-lg bg-viet-yellow hover:bg-viet-yellow-hover text-black text-[11px] font-black uppercase transition-all"
              >
                Thành lập Công ty
              </button>
            </div>

            {/* Box 3: Supermarket Chain */}
            <div className="bg-zinc-950/80 border border-viet-dark-border hover:border-emerald-500/40 rounded-xl p-5 flex flex-col justify-between transition-all">
              <div>
                <span className="inline-flex px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-[9px] font-bold uppercase mb-3">
                  VietMart Retail
                </span>
                <h4 className="text-sm font-bold text-zinc-100 mb-1">Chuỗi Siêu Thị Bán Lẻ</h4>
                <p className="text-[11px] text-zinc-500 leading-normal mb-4">
                  Doanh nghiệp tiêu dùng thiết yếu nội địa. Chịu ảnh hưởng trực tiếp bởi sức tiêu thụ của người dân (Lạm phát).
                </p>
                <div className="space-y-1.5 text-[10px] text-zinc-400 font-mono border-t border-viet-dark-border pt-3">
                  <div>Đầu ra: Thiết yếu nội địa</div>
                  <div>Nhập khẩu: Trung bình</div>
                </div>
              </div>
              <button
                onClick={() => handleStartBusiness('retail')}
                className="w-full mt-6 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold uppercase transition-all"
              >
                Thành lập Công ty
              </button>
            </div>
          </div>
        </div>
      ) : (
        // Active Business Panel
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Cols: Business Stats & Operates */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-viet-dark-card border border-viet-dark-border rounded-xl p-5 shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
              <div className="flex items-center justify-between border-b border-viet-dark-border pb-3 mb-4">
                <div>
                  <h3 className="text-sm font-bold text-zinc-100">
                    Báo Cáo Hoạt Động Doanh Nghiệp Hàng Tháng
                  </h3>
                  <p className="text-[11px] text-zinc-500 mt-0.5">Vận hành và theo dõi tác động các chỉ số vĩ mô HOSE lên công ty.</p>
                </div>
                <button
                  onClick={runBusinessCycle}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-viet-red hover:bg-viet-red-hover text-white text-xs font-bold uppercase tracking-wider transition-all shadow-[0_4px_12px_rgba(226,26,34,0.2)]"
                >
                  <RefreshCw className="w-3.5 h-3.5 animate-spin-slow" /> Chạy Kỳ Kinh Doanh
                </button>
              </div>

              {/* Grid Metrics */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-black/40 border border-viet-dark-border p-3 rounded-lg">
                  <span className="text-[9px] text-zinc-500 uppercase font-bold block mb-1">Doanh Thu Ghi Nhận</span>
                  <span className="text-base font-black text-zinc-200 font-mono">
                    {biz.revenue.toLocaleString('vi-VN')} đ
                  </span>
                </div>
                <div className="bg-black/40 border border-viet-dark-border p-3 rounded-lg">
                  <span className="text-[9px] text-zinc-500 uppercase font-bold block mb-1">Hiệu Suất ROE</span>
                  <span className="text-base font-black text-viet-yellow font-mono">
                    {biz.roe}%
                  </span>
                </div>
                <div className="bg-black/40 border border-viet-dark-border p-3 rounded-lg">
                  <span className="text-[9px] text-zinc-500 uppercase font-bold block mb-1">Định Giá Doanh Nghiệp</span>
                  <span className="text-base font-black text-emerald-500 font-mono">
                    {biz.valuation.toLocaleString('vi-VN')} đ
                  </span>
                </div>
                <div className="bg-black/40 border border-viet-dark-border p-3 rounded-lg">
                  <span className="text-[9px] text-zinc-500 uppercase font-bold block mb-1">Chi Phí Vận Tải</span>
                  <span className="text-xs font-black text-zinc-300 font-mono">
                    {biz.transport_cost.toLocaleString('vi-VN')} đ
                  </span>
                </div>
                <div className="bg-black/40 border border-viet-dark-border p-3 rounded-lg">
                  <span className="text-[9px] text-zinc-500 uppercase font-bold block mb-1">Chi Phí Logistics</span>
                  <span className="text-xs font-black text-zinc-300 font-mono">
                    {biz.logistics_cost.toLocaleString('vi-VN')} đ
                  </span>
                </div>
                <div className="bg-black/40 border border-viet-dark-border p-3 rounded-lg">
                  <span className="text-[9px] text-zinc-500 uppercase font-bold block mb-1">Sức mua tiêu dùng</span>
                  <span className="text-xs font-black text-zinc-300 font-mono">
                    {biz.customer_spending_index}%
                  </span>
                </div>
              </div>

              {/* Financial Balance Sheet calculations */}
              <div className="bg-zinc-950/80 border border-viet-dark-border rounded-lg p-4">
                <h4 className="text-xs font-bold text-zinc-300 mb-3 flex items-center gap-1.5">
                  <BarChart2 className="w-4 h-4 text-viet-yellow" /> Báo Cáo Kết Quả Kinh Doanh (P&L) Hàng Tháng
                </h4>
                <div className="space-y-2.5 text-xs text-zinc-400 font-mono">
                  <div className="flex justify-between">
                    <span>(+) Doanh thu thuần:</span>
                    <span className="text-zinc-200">{biz.revenue.toLocaleString('vi-VN')} đ</span>
                  </div>
                  <div className="flex justify-between text-red-400">
                    <span>(-) Giá vốn nhập hàng:</span>
                    <span>-{biz.import_cost.toLocaleString('vi-VN')} đ</span>
                  </div>
                  <div className="flex justify-between text-red-400">
                    <span>(-) Chi phí vận chuyển nội địa:</span>
                    <span>-{biz.transport_cost.toLocaleString('vi-VN')} đ</span>
                  </div>
                  <div className="flex justify-between text-red-400">
                    <span>(-) Chi phí kho bãi logistics:</span>
                    <span>-{biz.logistics_cost.toLocaleString('vi-VN')} đ</span>
                  </div>
                  <div className="flex justify-between border-t border-viet-dark-border pt-2 text-sm font-bold">
                    <span className="text-zinc-200">(=) Lợi nhuận ròng hàng kỳ:</span>
                    {getSymmetryTag(biz.revenue - (biz.import_cost + biz.transport_cost + biz.logistics_cost))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right 1 Col: Dynamic transmission visualizer */}
          <div className="bg-viet-dark-card border border-viet-dark-border rounded-xl p-5 shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-viet-yellow" /> Cổng Truyền Dẫn Vĩ Mô (Causal Vectors)
            </h3>

            <div className="space-y-4">
              {/* Indicator 1: USD/VND Tỷ giá */}
              <div className="bg-black/40 border border-viet-dark-border p-3.5 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Tác Động Tỷ Giá</span>
                  <span className="text-xs font-mono font-bold text-zinc-200">
                    {macro.usd_vnd.toLocaleString('vi-VN')}
                  </span>
                </div>
                {biz.type === 'export_oriented' ? (
                  <p className="text-[10px] text-emerald-500 leading-relaxed font-sans">
                    🟢 Tỷ giá USD/VND cao giúp doanh thu xuất khẩu cà phê quy đổi sang VND gia tăng đáng kể (+{((macro.usd_vnd - 25000) / 10000 * 100).toFixed(1)}%).
                  </p>
                ) : biz.type === 'import_oriented' ? (
                  <p className="text-[10px] text-red-500 leading-relaxed font-sans">
                    🔴 Tỷ giá USD/VND cao làm giá vốn linh kiện công nghệ nhập khẩu đắt đỏ hơn (+{((macro.usd_vnd - 25000) / 8000 * 100).toFixed(1)}%).
                  </p>
                ) : (
                  <p className="text-[10px] text-zinc-500 leading-relaxed font-sans">
                    ⚪ Ít chịu tác động trực tiếp do bán lẻ nội địa, chủ yếu nhập kho hàng trung gian.
                  </p>
                )}
              </div>

              {/* Indicator 2: CPI Lạm phát */}
              <div className="bg-black/40 border border-viet-dark-border p-3.5 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Tác Động Lạm Phát</span>
                  <span className="text-xs font-mono font-bold text-zinc-200">{macro.inflation_rate}%</span>
                </div>
                {macro.inflation_rate > 5.0 ? (
                  <p className="text-[10px] text-red-500 leading-relaxed font-sans">
                    🔴 Lạm phát cao {macro.inflation_rate}% vượt ngưỡng an toàn. Cầu tiêu dùng co hẹp, sức mua khách hàng giảm còn {biz.customer_spending_index}%.
                  </p>
                ) : (
                  <p className="text-[10px] text-emerald-500 leading-relaxed font-sans">
                    🟢 Lạm phát dưới kiểm soát ổn định {macro.inflation_rate}%. Sức mua tiêu dùng của người dân duy trì mức 100% khỏe mạnh.
                  </p>
                )}
              </div>

              {/* Indicator 3: Transport costs shock */}
              <div className="bg-black/40 border border-viet-dark-border p-3.5 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase">Chi Phí Vận Chuyển logistics</span>
                  <span className="text-xs font-mono font-bold text-zinc-200">
                    {(biz.transport_cost + biz.logistics_cost).toLocaleString('vi-VN')} đ
                  </span>
                </div>
                {macro.inflation_rate > 4.0 ? (
                  <p className="text-[10px] text-red-400 leading-relaxed font-sans">
                    ⚠️ Giá dầu nhiên liệu đầu vào leo thang, làm gia tăng phí vận chuyển nội địa và lưu bãi lưu kho của startup.
                  </p>
                ) : (
                  <p className="text-[10px] text-zinc-500 leading-relaxed font-sans">
                    🟢 Chi phí logistics ổn định bình thường, bảo toàn lợi nhuận tối ưu cho ban quản trị.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default PhienCho;
