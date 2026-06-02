/**
 * PHIÊN CHỢ GAME
 * 5-day market trading simulation
 */

import React, { useEffect, useState } from 'react';
import { usePhienChoStore } from '../store/phienChoStore';
import { useGameContext } from './GameContainer';
import { useGameStore } from '../store/useGameStore';

interface PhienChoGameProps {
  onGameEnd?: (score: number, xp: number) => void;
}

export const PhienChoGame: React.FC<PhienChoGameProps> = ({ onGameEnd }) => {
  const game = usePhienChoStore((s) => s.game);
  const makeDecision = usePhienChoStore((s) => s.makeDecision);
  const advanceDay = usePhienChoStore((s) => s.advanceDay);
  const endGame = usePhienChoStore((s) => s.endGame);
  const gameContext = useGameContext();
  const globalStore = useGameStore();

  const [buyVolume, setBuyVolume] = useState(100);
  const [sellVolume, setSellVolume] = useState(0);

  // Auto-advance after decision
  const handleDecision = (action: 'buy' | 'sell' | 'hold') => {
    const volume = action === 'buy' ? buyVolume : action === 'sell' ? sellVolume : 0;
    const result = makeDecision(action, volume);

    if (result.success) {
      // Award XP for decision
      globalStore.addXP(10, `Quyết định ${action} tại ngày ${game?.currentDay}`);

      // Small delay before advancing
      setTimeout(() => {
        advanceDay();
      }, 1000);
    }
  };

  if (!game) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800">
        <button
          onClick={() => usePhienChoStore.setState({ game: usePhienChoStore.getState().startGame() })}
          className="px-8 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-lg transition"
        >
          🎮 Bắt đầu Phiên Chợ
        </button>
      </div>
    );
  }

  const portfolioValue = game.portfolio * game.currentPrice;
  const totalValue = game.cash + portfolioValue;
  const unrealizedPnL = portfolioValue - game.portfolio * game.avgBuyPrice;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-6">
      {/* Header */}
      <div className="max-w-6xl mx-auto mb-8">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-4xl font-bold text-emerald-400">📊 Phiên Chợ</h1>
          <div className="text-right">
            <p className="text-slate-300 text-sm">Ngày {game.currentDay} / 5</p>
            <p className="text-emerald-400 font-bold text-lg">
              {totalValue.toLocaleString('vi-VN')} VND
            </p>
          </div>
        </div>

        {/* Status bar */}
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-slate-800 border border-slate-700 rounded p-4">
            <p className="text-slate-400 text-sm">Giá hiện tại</p>
            <p className="text-emerald-400 font-bold text-2xl">{game.currentPrice.toLocaleString()}</p>
          </div>
          <div className="bg-slate-800 border border-slate-700 rounded p-4">
            <p className="text-slate-400 text-sm">Cổ phiếu nắm giữ</p>
            <p className="text-blue-400 font-bold text-2xl">{game.portfolio}</p>
          </div>
          <div className="bg-slate-800 border border-slate-700 rounded p-4">
            <p className="text-slate-400 text-sm">Tiền mặt</p>
            <p className="text-slate-100 font-bold text-2xl">{game.cash.toLocaleString()}</p>
          </div>
          <div className={`bg-slate-800 border rounded p-4 ${unrealizedPnL >= 0 ? 'border-emerald-600' : 'border-red-600'}`}>
            <p className="text-slate-400 text-sm">Lãi/Lỗ chưa thực hiện</p>
            <p className={`font-bold text-2xl ${unrealizedPnL >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {unrealizedPnL >= 0 ? '+' : ''}{unrealizedPnL.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-3 gap-6">
        {/* Price Chart */}
        <div className="col-span-2 bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h2 className="text-xl font-bold text-slate-100 mb-4">📈 Biểu đồ giá</h2>

          {/* Simple bar chart */}
          <div className="flex items-end justify-center gap-2 h-48 mb-4">
            {game.priceHistory.map((price, idx) => {
              const minPrice = Math.min(...game.priceHistory);
              const maxPrice = Math.max(...game.priceHistory);
              const range = maxPrice - minPrice || 1;
              const heightPct = ((price - minPrice) / range) * 100;

              return (
                <div key={idx} className="flex flex-col items-center flex-1">
                  <div
                    className={`w-full rounded-t ${idx === game.priceHistory.length - 1 ? 'bg-emerald-500' : 'bg-slate-600'}`}
                    style={{ height: `${heightPct}%` }}
                    title={price.toLocaleString()}
                  ></div>
                  <p className="text-xs text-slate-400 mt-2">Day {idx + 1}</p>
                </div>
              );
            })}
          </div>

          {/* Price range */}
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-slate-400">Min</p>
              <p className="text-slate-100 font-bold">{Math.min(...game.priceHistory).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-slate-400">Hiện tại</p>
              <p className="text-emerald-400 font-bold">{game.currentPrice.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-slate-400">Max</p>
              <p className="text-slate-100 font-bold">{Math.max(...game.priceHistory).toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* Trading Panel */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h2 className="text-xl font-bold text-slate-100 mb-4">🔔 Quyết định</h2>

          <div className="space-y-4">
            {/* Buy Section */}
            <div className="border border-emerald-600 rounded p-4 bg-emerald-900/20">
              <label className="text-emerald-400 font-bold block mb-2">Mua (Buy)</label>
              <input
                type="number"
                min="1"
                max="100"
                value={buyVolume}
                onChange={(e) => setBuyVolume(parseInt(e.target.value) || 0)}
                className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-slate-100 mb-3"
              />
              <p className="text-xs text-slate-300 mb-3">
                Tổng: {(buyVolume * game.currentPrice).toLocaleString()} VND
              </p>
              <button
                onClick={() => handleDecision('buy')}
                disabled={game.gameStatus !== 'active'}
                className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold py-2 rounded transition"
              >
                ✅ Mua {buyVolume} cổ phiếu
              </button>
            </div>

            {/* Hold Section */}
            <button
              onClick={() => handleDecision('hold')}
              disabled={game.gameStatus !== 'active'}
              className="w-full bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-slate-100 font-bold py-3 rounded transition"
            >
              ⏸️ Giữ vị thế
            </button>

            {/* Sell Section */}
            {game.portfolio > 0 && (
              <div className="border border-red-600 rounded p-4 bg-red-900/20">
                <label className="text-red-400 font-bold block mb-2">Bán (Sell)</label>
                <input
                  type="number"
                  min="1"
                  max={game.portfolio}
                  value={sellVolume}
                  onChange={(e) => setSellVolume(Math.min(game.portfolio, parseInt(e.target.value) || 0))}
                  className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-slate-100 mb-3"
                />
                <p className="text-xs text-slate-300 mb-3">
                  Thu về: {(sellVolume * game.currentPrice).toLocaleString()} VND
                </p>
                <button
                  onClick={() => handleDecision('sell')}
                  disabled={game.gameStatus !== 'active'}
                  className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold py-2 rounded transition"
                >
                  ❌ Bán {sellVolume} cổ phiếu
                </button>
              </div>
            )}
          </div>

          {/* Event Log */}
          {game.eventLog.length > 0 && (
            <div className="mt-6 pt-4 border-t border-slate-700">
              <p className="text-slate-400 text-sm font-bold mb-2">📰 Sự kiện</p>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {game.eventLog.slice(0, 3).map((evt, idx) => (
                  <div key={idx} className="text-xs text-slate-300 p-2 bg-slate-900/50 rounded">
                    <p>Ngày {evt.day}: {evt.description}</p>
                    <p className={evt.priceImpact > 0 ? 'text-emerald-400' : 'text-red-400'}>
                      {evt.priceImpact > 0 ? '📈' : '📉'} {evt.priceImpact.toFixed(1)}%
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Game Over Modal */}
      {game.gameStatus === 'completed' && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-900 border-2 border-emerald-500 rounded-lg p-8 max-w-md text-center">
            <h2 className="text-3xl font-bold text-emerald-400 mb-4">🏆 Kết thúc!</h2>

            <div className="space-y-4 mb-6">
              <div>
                <p className="text-slate-400 text-sm">Điểm số</p>
                <p className="text-3xl font-bold text-emerald-400">{game.finalScore}</p>
              </div>
              <div>
                <p className="text-slate-400 text-sm">XP nhận được</p>
                <p className="text-2xl font-bold text-blue-400">+{game.finalXP}</p>
              </div>
              <div>
                <p className="text-slate-400 text-sm">Tổng giá trị cuối cùng</p>
                <p className="text-2xl font-bold text-slate-100">{(game.cash + game.portfolio * game.currentPrice).toLocaleString()} VND</p>
              </div>
            </div>

            <button
              onClick={() => {
                usePhienChoStore.getState().resetGame();
                onGameEnd?.(game.finalScore, game.finalXP);
              }}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded transition"
            >
              ✅ Xong
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
