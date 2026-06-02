/**
 * HOSE GAME (Ho Chi Minh Stock Exchange)
 * Stock trading with real market data
 */

import React, { useEffect, useState } from 'react';
import { usePortfolioStore } from '../store/portfolioStore';
import { useGameContext } from './GameContainer';
import { useGameStore } from '../store/useGameStore';

interface HOSEGameProps {
  onGameEnd?: () => void;
}

export const HOSEGame: React.FC<HOSEGameProps> = ({ onGameEnd }) => {
  const portfolio = usePortfolioStore();
  const gameContext = useGameContext();
  const globalStore = useGameStore();

  const [selectedTicker, setSelectedTicker] = useState('FPT');
  const [orderType, setOrderType] = useState<'buy' | 'sell'>('buy');
  const [orderPrice, setOrderPrice] = useState(0);
  const [orderQuantity, setOrderQuantity] = useState(100);
  const [watchlist, setWatchlist] = useState(['FPT', 'HPG', 'VNM', 'VJC', 'VHC']);

  // Simulate market data
  const [marketPrices, setMarketPrices] = useState<Record<string, number>>({
    FPT: 125000,
    HPG: 28000,
    VNM: 68000,
    VJC: 95000,
    VHC: 72000,
  });

  // Sync with global world state
  useEffect(() => {
    if (gameContext?.lastEvent) {
      // Update prices based on event
      const priceChange = gameContext.lastEvent.severity * (Math.random() - 0.5) * 0.02;
      setMarketPrices((prev) => ({
        ...prev,
        [selectedTicker]: prev[selectedTicker] * (1 + priceChange),
      }));
    }
  }, [gameContext?.lastEvent]);

  const currentPrice = marketPrices[selectedTicker] || 0;
  const position = portfolio.getPosition(selectedTicker);
  const totalCash = portfolio.cash;

  const handlePlaceOrder = () => {
    if (orderType === 'buy') {
      const result = portfolio.buyStock(selectedTicker, 'Stock', orderQuantity, currentPrice);
      if (result.success) {
        globalStore.addXP(15, `Mua ${orderQuantity} ${selectedTicker} tại ${currentPrice.toLocaleString()} VND`);
      }
    } else {
      const result = portfolio.sellStock(selectedTicker, orderQuantity, currentPrice);
      if (result.success) {
        globalStore.addXP(20, `Bán ${orderQuantity} ${selectedTicker} tại ${currentPrice.toLocaleString()} VND`);
      }
    }
  };

  const tickerInfo = [
    { symbol: 'FPT', name: 'Công nghệ FPT', sector: 'IT' },
    { symbol: 'HPG', name: 'Tập đoàn Hòa Phát', sector: 'Thép' },
    { symbol: 'VNM', name: 'Sữa Vinamilk', sector: 'FMCG' },
    { symbol: 'VJC', name: 'Vietjet Aviation', sector: 'Hàng không' },
    { symbol: 'VHC', name: 'Thủy sản Vĩnh Hoàn', sector: 'Thủy sản' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-4xl font-bold text-blue-400">📈 HOSE - Sàn giao dịch chứng khoán</h1>
          <div className="text-right">
            <p className="text-emerald-400 font-bold text-lg">
              💰 {totalCash.toLocaleString('vi-VN')} VND
            </p>
            <p className="text-slate-300 text-sm">
              Tổng tài sản: {portfolio.totalValue.toLocaleString('vi-VN')} VND
            </p>
          </div>
        </div>

        {/* Portfolio Summary */}
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-slate-800 border border-slate-700 rounded p-3">
            <p className="text-slate-400 text-xs">Vị thế</p>
            <p className="text-emerald-400 font-bold text-lg">{portfolio.positions.length}</p>
          </div>
          <div className="bg-slate-800 border border-slate-700 rounded p-3">
            <p className="text-slate-400 text-xs">Lợi nhuận chưa thực hiện</p>
            <p className={`font-bold text-lg ${portfolio.unrealizedPnL >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {portfolio.unrealizedPnL >= 0 ? '+' : ''}{(portfolio.unrealizedPnL / 1000000).toFixed(1)}M
            </p>
          </div>
          <div className="bg-slate-800 border border-slate-700 rounded p-3">
            <p className="text-slate-400 text-xs">Lợi nhuận đã thực hiện</p>
            <p className={`font-bold text-lg ${portfolio.realizedPnL >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {portfolio.realizedPnL >= 0 ? '+' : ''}{(portfolio.realizedPnL / 1000000).toFixed(1)}M
            </p>
          </div>
          <div className="bg-slate-800 border border-slate-700 rounded p-3">
            <p className="text-slate-400 text-xs">Lợi suất</p>
            <p className={`font-bold text-lg ${portfolio.returnPct >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {portfolio.returnPct >= 0 ? '+' : ''}{portfolio.returnPct.toFixed(2)}%
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-4 gap-6">
        {/* Market Watch */}
        <div className="col-span-3">
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-bold text-slate-100 mb-4">📊 Danh sách giám sát</h2>

            <div className="space-y-3">
              {watchlist.map((ticker) => {
                const price = marketPrices[ticker];
                const info = tickerInfo.find((t) => t.symbol === ticker);
                const change = (Math.random() - 0.5) * 5; // Simulated %

                return (
                  <div
                    key={ticker}
                    onClick={() => setSelectedTicker(ticker)}
                    className={`p-4 rounded cursor-pointer transition ${
                      selectedTicker === ticker
                        ? 'bg-blue-900 border-2 border-blue-500'
                        : 'bg-slate-700 border border-slate-600 hover:border-slate-500'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-bold text-slate-100">{ticker}</p>
                        <p className="text-xs text-slate-400">{info?.name}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-emerald-400">{price.toLocaleString()}</p>
                        <p className={change >= 0 ? 'text-emerald-400 text-sm' : 'text-red-400 text-sm'}>
                          {change >= 0 ? '📈' : '📉'} {change.toFixed(2)}%
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Portfolio Positions */}
          {portfolio.positions.length > 0 && (
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
              <h2 className="text-xl font-bold text-slate-100 mb-4">💼 Vị thế hiện tại</h2>

              <div className="space-y-3">
                {portfolio.positions.map((pos) => (
                  <div key={pos.symbol} className="p-4 bg-slate-700 rounded border border-slate-600">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-bold text-slate-100">{pos.symbol} × {pos.quantity}</p>
                        <p className="text-xs text-slate-400">Giá vốn: {pos.avgBuyPrice.toLocaleString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-emerald-400 font-bold">{pos.totalValue.toLocaleString()}</p>
                        <p className={`text-sm ${pos.unrealizedPnL >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                          {pos.unrealizedPnL >= 0 ? '+' : ''}{pos.unrealizedPnL.toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedTicker(pos.symbol);
                        setOrderType('sell');
                        setOrderQuantity(Math.min(10, pos.quantity));
                      }}
                      className="w-full text-xs bg-red-600 hover:bg-red-700 text-white py-1 rounded transition"
                    >
                      Bán
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Order Entry Panel */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 h-fit">
          <h2 className="text-xl font-bold text-slate-100 mb-4">🔔 Đặt lệnh</h2>

          <div className="space-y-4">
            {/* Ticker Display */}
            <div className="bg-slate-700 p-3 rounded">
              <p className="text-xs text-slate-400">Mã chứng khoán</p>
              <p className="text-2xl font-bold text-blue-400">{selectedTicker}</p>
              <p className="text-sm text-emerald-400">
                {currentPrice.toLocaleString()} VND
              </p>
            </div>

            {/* Order Type */}
            <div className="flex gap-2">
              <button
                onClick={() => setOrderType('buy')}
                className={`flex-1 py-2 rounded font-bold transition ${
                  orderType === 'buy'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                Mua
              </button>
              <button
                onClick={() => setOrderType('sell')}
                className={`flex-1 py-2 rounded font-bold transition ${
                  orderType === 'sell'
                    ? 'bg-red-600 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                Bán
              </button>
            </div>

            {/* Quantity */}
            <div>
              <label className="text-xs text-slate-400 block mb-1">Khối lượng</label>
              <input
                type="number"
                min="1"
                value={orderQuantity}
                onChange={(e) => setOrderQuantity(parseInt(e.target.value) || 1)}
                className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-slate-100"
              />
            </div>

            {/* Price Info */}
            <div className="bg-slate-900 p-3 rounded">
              <p className="text-xs text-slate-400 mb-2">Giá dự kiến</p>
              <p className="text-lg font-bold text-emerald-400">
                {(currentPrice * orderQuantity).toLocaleString()} VND
              </p>
            </div>

            {/* Place Order Button */}
            <button
              onClick={handlePlaceOrder}
              disabled={
                (orderType === 'buy' && totalCash < currentPrice * orderQuantity) ||
                (orderType === 'sell' && (!position || position.quantity < orderQuantity))
              }
              className={`w-full py-3 rounded font-bold transition ${
                orderType === 'buy'
                  ? 'bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50'
                  : 'bg-red-600 hover:bg-red-700 disabled:opacity-50'
              } text-white`}
            >
              {orderType === 'buy' ? '✅ Mua' : '❌ Bán'}
            </button>

            {/* Help Text */}
            <p className="text-xs text-slate-400 text-center">
              {orderType === 'buy'
                ? `Tiền mặt cần: ${(currentPrice * orderQuantity).toLocaleString()}`
                : `Cổ phiếu có: ${position?.quantity || 0}`}
            </p>
          </div>

          {/* Recent Event */}
          {gameContext?.lastEvent && (
            <div className="mt-6 pt-4 border-t border-slate-700">
              <p className="text-xs text-slate-400 font-bold mb-2">📰 Tin mới</p>
              <p className="text-xs text-slate-300">
                {gameContext.lastEvent.description_vn}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
