import React from 'react';
import { useGameStore } from '../store/useGameStore';
import type { WorldEvent } from '../types';
import { 
  TrendingUp, TrendingDown, Shield, DollarSign, Activity, 
  Flame, Award, Briefcase, RefreshCw, Zap
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { state, triggerEvent, tickMarketPrices, resetGame } = useGameStore();
  const { macro, active_events, player } = state;

  const handleTriggerCustom = async (type: string) => {
    let event: WorldEvent;
    
    switch (type) {
      case 'fed_hike':
        event = {
          id: `evt_fed_${Date.now()}`,
          type: 'interest_rate',
          severity: 4,
          source: 'player_action',
          description_vn: 'Cục Dự trữ Liên bang Mỹ (Fed) công bố tăng lãi suất cơ bản thêm 0.25 điểm % chống lạm phát!',
          started_at: new Date().toISOString(),
          duration_hours: 24,
          affected_sectors: ['banking', 'stocks'],
          causal_rule_ids: ['CR_004'],
        };
        break;
      case 'sbv_cut':
        event = {
          id: `evt_sbv_${Date.now()}`,
          type: 'interest_rate',
          severity: 3,
          source: 'player_action',
          description_vn: 'Ngân hàng Nhà nước Việt Nam (NHNN) giảm 0.25% lãi suất điều hành hỗ trợ hồi phục kinh tế!',
          started_at: new Date().toISOString(),
          duration_hours: 48,
          affected_sectors: ['stocks', 'real_estate'],
          causal_rule_ids: ['CR_006'],
        };
        break;
      case 'oil_spike':
        event = {
          id: `evt_oil_${Date.now()}`,
          type: 'oil_price',
          severity: 4,
          source: 'player_action',
          description_vn: 'Giá dầu thô Brent thế giới bất ngờ tăng vọt hơn 10 USD/thùng do xung đột chuỗi cung ứng!',
          started_at: new Date().toISOString(),
          duration_hours: 72,
          affected_sectors: ['logistics', 'airlines'],
          causal_rule_ids: ['CR_009'],
        };
        break;
      case 'fdi_surge':
        event = {
          id: `evt_fdi_${Date.now()}`,
          type: 'trade_balance',
          severity: 3,
          source: 'player_action',
          description_vn: 'Dòng vốn FDI sản xuất đổ bộ kỷ lục vào khu công nghiệp phía Nam, đẩy thặng dư thương mại tăng!',
          started_at: new Date().toISOString(),
          duration_hours: 120,
          affected_sectors: ['logistics', 'manufacturing'],
          causal_rule_ids: ['CR_008'],
        };
        break;
      default:
        return;
    }

    await triggerEvent(event);
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Ticker Row */}
      <div className="bg-viet-dark-card border border-viet-dark-border rounded-xl p-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 shrink-0">
          <span className="flex items-center gap-1 text-[11px] font-bold text-viet-red bg-viet-red-dark/25 border border-viet-red/30 px-2 py-0.5 rounded">
            <Flame className="w-3.5 h-3.5 animate-pulse" /> TIN NÓNG VĨ MÔ
          </span>
        </div>
        <div className="flex-1 overflow-hidden relative h-5">
          <div className="absolute inset-0 flex items-center gap-8 animate-pulse">
            {active_events.length > 0 ? (
              <p className="text-xs text-zinc-300 font-medium">
                🚨 {active_events[active_events.length - 1].description_vn}
              </p>
            ) : (
              <p className="text-xs text-zinc-500 italic">Hiện không có sự kiện xung đột vĩ mô nào diễn ra.</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button 
            onClick={tickMarketPrices}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 border border-viet-dark-border text-[11px] font-semibold text-zinc-400 hover:text-white transition-all hover:bg-zinc-800"
          >
            <RefreshCw className="w-3 h-3" /> Tick Giá Sàn
          </button>
        </div>
      </div>

      {/* Overview Indicators Panel */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* VN-INDEX */}
        <div className="bg-viet-dark-card border border-viet-dark-border rounded-xl p-4 relative overflow-hidden shadow-[0_4px_16px_rgba(0,0,0,0.4)]">
          <div className="flex items-center justify-between text-zinc-500 text-[11px] font-bold uppercase tracking-wider mb-2">
            <span>Chỉ số VN-Index</span>
            <Activity className="w-4 h-4 text-viet-red" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-zinc-100 font-mono">
              {macro.vnindex.toLocaleString('vi-VN')}
            </span>
            <span className={`text-xs font-bold font-mono flex items-center ${
              macro.vnindex_change_pct >= 0 ? 'text-emerald-500' : 'text-red-500'
            }`}>
              {macro.vnindex_change_pct >= 0 ? <TrendingUp className="w-3.5 h-3.5 mr-0.5" /> : <TrendingDown className="w-3.5 h-3.5 mr-0.5" />}
              {macro.vnindex_change_pct >= 0 ? '+' : ''}{macro.vnindex_change_pct}%
            </span>
          </div>
          <div className="text-[10px] text-zinc-500 mt-2 font-mono">Phản ánh nhịp đập HOSE</div>
          <div className="absolute right-0 bottom-0 w-24 h-12 bg-gradient-to-t from-viet-red/5 to-transparent blur-md pointer-events-none" />
        </div>

        {/* Tỷ giá USD/VND */}
        <div className="bg-viet-dark-card border border-viet-dark-border rounded-xl p-4 relative overflow-hidden shadow-[0_4px_16px_rgba(0,0,0,0.4)]">
          <div className="flex items-center justify-between text-zinc-500 text-[11px] font-bold uppercase tracking-wider mb-2">
            <span>Tỷ giá USD/VND</span>
            <DollarSign className="w-4 h-4 text-viet-yellow" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-zinc-100 font-mono">
              {macro.usd_vnd.toLocaleString('vi-VN')}
            </span>
            <span className="text-[10px] text-zinc-400 font-bold bg-zinc-900 border border-viet-dark-border px-1.5 py-0.5 rounded">
              NHNN Peg
            </span>
          </div>
          <div className="text-[10px] text-zinc-500 mt-2 font-mono">Quyết định biên xuất nhập khẩu</div>
          <div className="absolute right-0 bottom-0 w-24 h-12 bg-gradient-to-t from-viet-yellow/5 to-transparent blur-md pointer-events-none" />
        </div>

        {/* Vàng SJC */}
        <div className="bg-viet-dark-card border border-viet-dark-border rounded-xl p-4 relative overflow-hidden shadow-[0_4px_16px_rgba(0,0,0,0.4)]">
          <div className="flex items-center justify-between text-zinc-500 text-[11px] font-bold uppercase tracking-wider mb-2">
            <span>Giá Vàng SJC</span>
            <Shield className="w-4 h-4 text-amber-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-black text-zinc-100 font-mono">
              {(macro.gold_sjc / 1000000).toFixed(2)}M
            </span>
            <span className="text-[10px] text-zinc-500 font-mono">VND/Lượng</span>
          </div>
          <div className="text-[10px] text-zinc-500 mt-2 font-mono">Tài sản phòng thủ rủi ro vĩ mô</div>
        </div>

        {/* Lãi suất điều hành */}
        <div className="bg-viet-dark-card border border-viet-dark-border rounded-xl p-4 relative overflow-hidden shadow-[0_4px_16px_rgba(0,0,0,0.4)]">
          <div className="flex items-center justify-between text-zinc-500 text-[11px] font-bold uppercase tracking-wider mb-2">
            <span>Lãi suất NHNN</span>
            <Activity className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-zinc-100 font-mono">
              {macro.policy_rate}%
            </span>
            <span className="text-[10px] text-zinc-500">CPI: {macro.inflation_rate}%</span>
          </div>
          <div className="text-[10px] text-zinc-500 mt-2 font-mono">Chính sách tiền tệ quốc gia</div>
        </div>
      </div>

      {/* Main split grid: Controls vs Player Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: World Controller */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-viet-dark-card border border-viet-dark-border rounded-xl p-5 shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
            <div className="flex items-center gap-2 mb-4 border-b border-viet-dark-border pb-3">
              <Zap className="w-5 h-5 text-viet-yellow" />
              <div>
                <h3 className="text-sm font-bold text-zinc-200">
                  Bảng Điều Khiển Cú Sốc Vĩ Mô (World State Engine)
                </h3>
                <p className="text-[11px] text-zinc-500">
                  Kích hoạt trực tiếp các sự kiện kinh tế để nghiên cứu sự biến đổi dây chuyền của tài sản.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Box 1: Fed Hike */}
              <button
                onClick={() => handleTriggerCustom('fed_hike')}
                className="group flex items-start gap-3 text-left p-3.5 rounded-lg bg-zinc-900 border border-viet-dark-border hover:border-viet-red/40 hover:bg-viet-red-dark/10 transition-all"
              >
                <div className="p-2 rounded bg-viet-red-dark/30 border border-viet-red/20 text-viet-red group-hover:scale-105 transition-transform">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-zinc-300">FED Tăng Lãi Suất (0.25%)</h4>
                  <p className="text-[10px] text-zinc-500 mt-0.5 leading-relaxed">
                    Dòng vốn ngoại rút ròng gián tiếp khỏi EM. Đẩy tỷ giá USD/VND căng thẳng. Cổ phiếu sụt giảm.
                  </p>
                </div>
              </button>

              {/* Box 2: NHNN Cut */}
              <button
                onClick={() => handleTriggerCustom('sbv_cut')}
                className="group flex items-start gap-3 text-left p-3.5 rounded-lg bg-zinc-900 border border-viet-dark-border hover:border-emerald-500/40 hover:bg-emerald-950/10 transition-all"
              >
                <div className="p-2 rounded bg-emerald-950/30 border border-emerald-500/20 text-emerald-500 group-hover:scale-105 transition-transform">
                  <TrendingDown className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-zinc-300">NHNN Hạ Lãi Suất</h4>
                  <p className="text-[10px] text-zinc-500 mt-0.5 leading-relaxed">
                    Nới lỏng tiền tệ mở rộng tín dụng. Hạ chi phí vay vốn. Kích hoạt bùng nổ thanh khoản HOSE.
                  </p>
                </div>
              </button>

              {/* Box 3: Oil Shock */}
              <button
                onClick={() => handleTriggerCustom('oil_spike')}
                className="group flex items-start gap-3 text-left p-3.5 rounded-lg bg-zinc-900 border border-viet-dark-border hover:border-amber-500/40 hover:bg-amber-950/10 transition-all"
              >
                <div className="p-2 rounded bg-amber-950/30 border border-amber-500/20 text-amber-500 group-hover:scale-105 transition-transform">
                  <Flame className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-zinc-300">Giá Dầu Thô Spike (+$10)</h4>
                  <p className="text-[10px] text-zinc-500 mt-0.5 leading-relaxed">
                    Kích hoạt lạm phát chi phí đẩy. Làm gia tăng đáng kể logistics vận chuyển, bóp nghẹt biên bán lẻ.
                  </p>
                </div>
              </button>

              {/* Box 4: FDI Surge */}
              <button
                onClick={() => handleTriggerCustom('fdi_surge')}
                className="group flex items-start gap-3 text-left p-3.5 rounded-lg bg-zinc-900 border border-viet-dark-border hover:border-viet-yellow/40 hover:bg-viet-yellow-dark/10 transition-all"
              >
                <div className="p-2 rounded bg-viet-yellow-dark/30 border border-viet-yellow/20 text-viet-yellow group-hover:scale-105 transition-transform">
                  <DollarSign className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-zinc-300">FDI Bùng Nổ → Thặng Dư Lớn</h4>
                  <p className="text-[10px] text-zinc-500 mt-0.5 leading-relaxed">
                    Ngoại tệ chảy mạnh vào khu công nghiệp. Cung USD dồi dào giải tỏa áp lực phá giá tiền tệ.
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Dynamic Causal Chain History */}
          <div className="bg-viet-dark-card border border-viet-dark-border rounded-xl p-5 shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">
              Lịch Sử Chuỗi Hệ Quả Nhân Quả (Causal Chain Logs)
            </h3>
            <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
              {state.causal_chain.length > 0 ? (
                state.causal_chain.map((c, i) => (
                  <div key={i} className="flex items-start gap-3 p-2.5 rounded bg-black/30 border border-viet-dark-border">
                    <span className="text-[10px] font-mono text-zinc-500 shrink-0 mt-0.5">{c.timestamp}</span>
                    <div>
                      <span className="text-xs font-bold text-viet-yellow block mb-0.5">{c.name}</span>
                      <p className="text-[10px] text-zinc-400 leading-relaxed">{c.description}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-zinc-500 italic text-center py-6">
                  Chưa có phản ứng dây chuyền nào được kích hoạt. Hãy thử bấm các cú sốc vĩ mô ở trên!
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right 1 Col: Player Hub */}
        <div className="space-y-6">
          <div className="bg-gradient-to-b from-viet-red-dark/20 to-viet-dark-card border border-viet-dark-border rounded-xl p-5 shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
            <h3 className="text-xs font-bold text-viet-yellow uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <Award className="w-4 h-4" /> Trạng Thái Nhà Đầu Tư
            </h3>

            <div className="space-y-4">
              {/* Levels & XP */}
              <div className="bg-black/40 border border-viet-dark-border p-3.5 rounded-lg text-center">
                <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-wider block mb-1">
                  Xếp Hạng Kỹ Năng
                </span>
                <span className="text-xl font-black text-zinc-100 uppercase tracking-wide">
                  {player.level === 0 ? 'F0 - Newbie' : player.level === 1 ? 'Nhà Phân Tích Cơ Bản' : player.level === 2 ? 'Kỹ Sư Quản Trị' : player.level === 3 ? 'Nhà Đầu Tư Thực Chiến' : 'Huyền Thoại Arena'}
                </span>
                
                {/* Progress bar */}
                <div className="mt-3.5">
                  <div className="flex justify-between text-[10px] text-zinc-400 font-mono mb-1">
                    <span>XP: {player.xp}</span>
                    <span>Bậc {player.level + 1}</span>
                  </div>
                  <div className="w-full bg-zinc-900 rounded-full h-2 overflow-hidden border border-viet-dark-border">
                    <div 
                      className="bg-gradient-to-r from-viet-red to-viet-yellow h-full rounded-full transition-all duration-500" 
                      style={{ width: `${(player.xp % 500) / 5}%` }} 
                    />
                  </div>
                </div>
              </div>

              {/* Virtual Cash Balance */}
              <div className="bg-black/40 border border-viet-dark-border p-3.5 rounded-lg flex items-center justify-between">
                <div>
                  <span className="text-zinc-500 text-[10px] font-bold uppercase block mb-0.5">Số Dư Tiền Mặt Ảo</span>
                  <span className="text-lg font-black text-emerald-500 font-mono">
                    {player.cash_vnd.toLocaleString('vi-VN')}
                  </span>
                  <span className="text-[10px] text-zinc-500 font-mono block">VND ảo</span>
                </div>
                <div className="p-2.5 rounded bg-emerald-950/20 border border-emerald-500/20 text-emerald-500">
                  <Briefcase className="w-5 h-5" />
                </div>
              </div>

              {/* Startup details if applicable */}
              {player.business ? (
                <div className="bg-black/40 border border-viet-dark-border p-3.5 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase">Doanh Nghiệp Sở Hữu</span>
                    <span className="inline-flex px-1.5 py-0.5 rounded bg-viet-yellow/10 text-viet-yellow border border-viet-yellow/20 text-[9px] font-bold uppercase">
                      {player.business.type === 'export_oriented' ? 'Xuất Khẩu' : player.business.type === 'import_oriented' ? 'Nhập Khẩu' : 'Bán Lẻ'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="bg-zinc-900/60 p-2 rounded">
                      <span className="text-[9px] text-zinc-500 uppercase block">ROE năm</span>
                      <span className="text-xs font-black text-zinc-300 font-mono">{player.business.roe}%</span>
                    </div>
                    <div className="bg-zinc-900/60 p-2 rounded">
                      <span className="text-[9px] text-zinc-500 uppercase block">Định giá</span>
                      <span className="text-xs font-black text-zinc-300 font-mono">{(player.business.valuation / 1000000).toFixed(1)}M</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-black/20 border border-dashed border-viet-dark-border p-4 rounded-lg text-center">
                  <span className="text-xs text-zinc-500 italic block mb-2">Chưa khởi lập Startup.</span>
                  <p className="text-[10px] text-zinc-600 leading-normal">
                    Đạt cấp bậc Kỹ Sư Quản Trị (Bậc 2+) để mở khóa phân hệ Phiên Chợ và vận hành công ty xuất nhập khẩu.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Reset Row */}
          <div className="flex justify-end">
            <button
              onClick={resetGame}
              className="text-[10px] text-zinc-500 font-semibold tracking-wider hover:text-zinc-300 uppercase flex items-center gap-1 py-1"
            >
              <RefreshCw className="w-3 h-3" /> Khởi Tạo Lại Game
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Dashboard;
