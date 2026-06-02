/**
 * CEO STARTUP GAME
 * 12-month business simulation
 */

import React, { useState } from 'react';
import { useBusinessStore } from '../store/businessStore';
import { useGameContext } from './GameContainer';
import { useGameStore } from '../store/useGameStore';

interface CEOStartupGameProps {
  onGameEnd?: (valuation: number, xp: number) => void;
}

export const CEOStartupGame: React.FC<CEOStartupGameProps> = ({ onGameEnd }) => {
  const business = useBusinessStore((s) => s.business);
  const startBusiness = useBusinessStore((s) => s.startBusiness);
  const hireEmployee = useBusinessStore((s) => s.hireEmployee);
  const launchMarketing = useBusinessStore((s) => s.launchMarketing);
  const adjustPricing = useBusinessStore((s) => s.adjustPricing);
  const fundraise = useBusinessStore((s) => s.fundraise);
  const cutCosts = useBusinessStore((s) => s.cutCosts);
  const advanceMonth = useBusinessStore((s) => s.advanceMonth);
  const endGame = useBusinessStore((s) => s.endGame);
  const gameContext = useGameContext();
  const globalStore = useGameStore();

  const [selectedIndustry, setSelectedIndustry] = useState<'saas' | 'ecommerce' | 'logistics' | 'fintech'>('saas');
  const [businessName, setBusinessName] = useState('MyStartup');

  if (!business) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-purple-400 text-center mb-12">🚀 CEO - Khởi nghiệp</h1>

          <div className="grid grid-cols-2 gap-6 mb-8">
            {/* Business Name */}
            <div className="col-span-2">
              <label className="text-slate-300 font-bold block mb-2">Tên công ty</label>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Nhập tên công ty..."
                className="w-full bg-slate-800 border border-slate-700 rounded px-4 py-3 text-slate-100"
              />
            </div>

            {/* Industry Selection */}
            {(['saas', 'ecommerce', 'logistics', 'fintech'] as const).map((ind) => (
              <button
                key={ind}
                onClick={() => setSelectedIndustry(ind)}
                className={`p-6 rounded-lg border-2 transition font-bold text-center ${
                  selectedIndustry === ind
                    ? 'border-purple-500 bg-purple-900/30 text-purple-300'
                    : 'border-slate-700 bg-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                {ind === 'saas' && '💻 SaaS'}
                {ind === 'ecommerce' && '🛍️ E-commerce'}
                {ind === 'logistics' && '🚚 Logistics'}
                {ind === 'fintech' && '💳 Fintech'}
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              startBusiness(businessName, selectedIndustry);
              globalStore.addXP(50, `Khởi động startup: ${businessName}`);
            }}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 rounded-lg text-lg transition"
          >
            ✅ Bắt đầu khởi nghiệp
          </button>
        </div>
      </div>
    );
  }

  const currentFinancial = business.financials[business.financials.length - 1];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-4xl font-bold text-purple-400 mb-2">{business.businessName}</h1>
            <p className="text-slate-400">
              {business.industry === 'saas' && '💻 SaaS Platform'}
              {business.industry === 'ecommerce' && '🛍️ E-commerce Store'}
              {business.industry === 'logistics' && '🚚 Logistics Company'}
              {business.industry === 'fintech' && '💳 Fintech Platform'}
              {' '} • Tháng {business.currentMonth} / 12
            </p>
          </div>
          <div className="text-right">
            <p className="text-slate-400 text-sm">Giai đoạn</p>
            <p className="text-2xl font-bold text-purple-400">
              {business.stage === 'seed' && '🌱 Seed'}
              {business.stage === 'series_a' && '🔵 Series A'}
              {business.stage === 'series_b' && '🔴 Series B'}
              {business.stage === 'growth' && '🚀 Growth'}
            </p>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-5 gap-4">
          <div className="bg-slate-800 border border-slate-700 rounded p-3">
            <p className="text-xs text-slate-400">MRR</p>
            <p className="text-xl font-bold text-emerald-400">
              {(business.metrics.mrr / 1000000).toFixed(1)}M
            </p>
          </div>
          <div className="bg-slate-800 border border-slate-700 rounded p-3">
            <p className="text-xs text-slate-400">Khách hàng</p>
            <p className="text-xl font-bold text-blue-400">{business.metrics.customerCount}</p>
          </div>
          <div className="bg-slate-800 border border-slate-700 rounded p-3">
            <p className="text-xs text-slate-400">Nhân viên</p>
            <p className="text-xl font-bold text-purple-400">{business.metrics.employeeCount}</p>
          </div>
          <div className="bg-slate-800 border border-slate-700 rounded p-3">
            <p className="text-xs text-slate-400">Runway</p>
            <p className="text-xl font-bold text-orange-400">
              {currentFinancial.runway.toFixed(1)} tháng
            </p>
          </div>
          <div className="bg-slate-800 border border-slate-700 rounded p-3">
            <p className="text-xs text-slate-400">Tiền mặt</p>
            <p className="text-xl font-bold text-slate-100">
              {(currentFinancial.cash / 1000000).toFixed(1)}M
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-3 gap-6">
        {/* Financials Chart */}
        <div className="col-span-2 space-y-6">
          {/* Monthly P&L */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <h2 className="text-xl font-bold text-slate-100 mb-4">📊 Báo cáo tài chính</h2>

            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-slate-700 rounded">
                <p className="text-slate-300">Doanh thu</p>
                <p className="text-emerald-400 font-bold">
                  +{currentFinancial.revenue.toLocaleString()}
                </p>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-700 rounded">
                <p className="text-slate-300">Chi phí hàng hóa</p>
                <p className="text-red-400 font-bold">
                  -{currentFinancial.cogs.toLocaleString()}
                </p>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-700 rounded">
                <p className="text-slate-300">Chi phí vận hành</p>
                <p className="text-red-400 font-bold">
                  -{currentFinancial.opex.toLocaleString()}
                </p>
              </div>
              <div className="flex justify-between items-center p-4 bg-slate-600 rounded border-2 border-purple-600">
                <p className="text-slate-100 font-bold">Lợi nhuận ròng</p>
                <p className={`font-bold text-lg ${currentFinancial.netIncome >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {currentFinancial.netIncome >= 0 ? '+' : ''}
                  {currentFinancial.netIncome.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* Decision History */}
          {business.decisions.length > 0 && (
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
              <h2 className="text-xl font-bold text-slate-100 mb-4">📝 Lịch sử quyết định</h2>

              <div className="space-y-2 max-h-48 overflow-y-auto">
                {business.decisions.slice(0, 5).map((dec, idx) => (
                  <div key={idx} className="p-3 bg-slate-700 rounded text-sm">
                    <p className="text-slate-300">{dec.description}</p>
                    <p className="text-xs text-slate-400 mt-1">Tháng {dec.month}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Decision Panel */}
        <div className="space-y-4">
          {/* Month Progress */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <p className="text-sm text-slate-400 mb-2">Tiến độ tháng</p>
            <div className="w-full bg-slate-700 rounded-full h-2 mb-3">
              <div
                className="bg-purple-600 h-2 rounded-full transition-all"
                style={{ width: `${(business.currentMonth / 12) * 100}%` }}
              ></div>
            </div>
            <p className="text-slate-300 text-sm">Tháng {business.currentMonth} / 12</p>
          </div>

          {/* Action Buttons */}
          {business.gameStatus === 'active' && (
            <div className="space-y-3">
              <button
                onClick={() => {
                  const result = hireEmployee();
                  if (result.success) {
                    globalStore.addXP(10, 'Thuê nhân viên');
                  }
                }}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded transition text-sm"
              >
                👤 Thuê nhân viên
              </button>

              <button
                onClick={() => {
                  const result = launchMarketing();
                  if (result.success) {
                    globalStore.addXP(15, 'Chiến dịch marketing');
                  }
                }}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded transition text-sm"
              >
                📢 Marketing
              </button>

              <button
                onClick={() => {
                  const result = adjustPricing('increase');
                  if (result.success) {
                    globalStore.addXP(10, 'Điều chỉnh giá');
                  }
                }}
                className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 rounded transition text-sm"
              >
                💰 Tăng giá
              </button>

              <button
                onClick={() => {
                  const result = fundraise(500000);
                  if (result.success) {
                    globalStore.addXP(30, 'Gọi vốn');
                  }
                }}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded transition text-sm"
              >
                💵 Gọi vốn
              </button>

              <button
                onClick={() => {
                  const result = cutCosts();
                  if (result.success) {
                    globalStore.addXP(15, 'Cắt giảm chi phí');
                  }
                }}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded transition text-sm"
              >
                ✂️ Cắt chi phí
              </button>

              <button
                onClick={() => {
                  advanceMonth();
                  globalStore.addXP(25, `Hoàn thành tháng ${business.currentMonth + 1}`);
                }}
                className="w-full bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 rounded transition text-sm border-2 border-slate-600"
              >
                ⏭️ Tháng tiếp theo
              </button>
            </div>
          )}

          {/* Fundraising History */}
          {business.fundraisingRounds.length > 0 && (
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-4 mt-4">
              <p className="text-xs font-bold text-slate-400 mb-3">💼 Vốn</p>
              {business.fundraisingRounds.map((round, idx) => (
                <div key={idx} className="text-xs mb-2 p-2 bg-slate-700 rounded">
                  <p className="text-slate-300 font-bold">{round.round}</p>
                  <p className="text-emerald-400">{(round.amount / 1000000).toFixed(1)}M</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Game Over Modal */}
      {business.gameStatus === 'exited' && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-900 border-2 border-purple-500 rounded-lg p-8 max-w-md text-center">
            <h2 className="text-3xl font-bold text-purple-400 mb-4">🏆 Thoát khỏi thị trường!</h2>

            <div className="space-y-4 mb-6">
              <div>
                <p className="text-slate-400 text-sm">Định giá cuối cùng</p>
                <p className="text-3xl font-bold text-emerald-400">
                  {(business.finalValuation / 1000000).toFixed(1)}M VND
                </p>
              </div>
              <div>
                <p className="text-slate-400 text-sm">XP nhận được</p>
                <p className="text-2xl font-bold text-blue-400">+{business.finalXP}</p>
              </div>
            </div>

            <button
              onClick={() => {
                useBusinessStore.getState().resetBusiness();
                onGameEnd?.(business.finalValuation, business.finalXP);
              }}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded transition"
            >
              ✅ Xong
            </button>
          </div>
        </div>
      )}

      {business.gameStatus === 'bankruptcy' && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-900 border-2 border-red-500 rounded-lg p-8 max-w-md text-center">
            <h2 className="text-3xl font-bold text-red-400 mb-4">💀 Phá sản!</h2>
            <p className="text-slate-300 mb-6">Công ty của bạn không đủ tiền mặt để tiếp tục hoạt động.</p>

            <button
              onClick={() => {
                useBusinessStore.getState().resetBusiness();
                onGameEnd?.(0, 0);
              }}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded transition"
            >
              ✅ Xong
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
