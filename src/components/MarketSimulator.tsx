import React, { useState } from 'react';
import { useGameStore } from '../store/useGameStore';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { 
  TrendingUp, TrendingDown, ShoppingBag 
} from 'lucide-react';

export const MarketSimulator: React.FC = () => {
  const { state, marketStocks, buyStock, sellStock } = useGameStore();
  const [selectedSymbol, setSelectedSymbol] = useState('FPT');
  const [tradeType, setTradeType] = useState<'BUY' | 'SELL'>('BUY');
  const [tradeQty, setTradeQty] = useState(10);
  const [tradeResult, setTradeResult] = useState<{ success: boolean; message: string } | null>(null);

  const selectedStock = marketStocks.find(s => s.symbol === selectedSymbol) || marketStocks[0];
  const playerPortfolio = state.player.portfolio;
  const heldItem = playerPortfolio.find(item => item.symbol === selectedSymbol);

  // Transform standard history format to recharts dataset
  const chartData = selectedStock.history.map((price, idx) => ({
    time: `P${idx + 1}`,
    value: price,
  }));

  const handleExecuteTrade = () => {
    setTradeResult(null);
    if (tradeQty <= 0) {
      setTradeResult({ success: false, message: 'Số lượng giao dịch phải lớn hơn 0.' });
      return;
    }

    let res: { success: boolean; message: string };
    if (tradeType === 'BUY') {
      res = buyStock(selectedSymbol, tradeQty);
    } else {
      res = sellStock(selectedSymbol, tradeQty);
    }

    setTradeResult(res);

    // Auto-clear message
    setTimeout(() => {
      setTradeResult(null);
    }, 3000);
  };

  const getSymmetryIcon = (change: number) => {
    return change >= 0 ? (
      <span className="inline-flex items-center text-xs font-bold text-emerald-500 font-mono">
        <TrendingUp className="w-3.5 h-3.5 mr-0.5" /> +{(change * 100).toFixed(1)}%
      </span>
    ) : (
      <span className="inline-flex items-center text-xs font-bold text-red-500 font-mono">
        <TrendingDown className="w-3.5 h-3.5 mr-0.5" /> {(change * 100).toFixed(1)}%
      </span>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Stocks Horizontal List Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {marketStocks.map(stock => {
          const firstPrice = stock.history[0];
          const changeRatio = (stock.price - firstPrice) / firstPrice;
          const isSelected = stock.symbol === selectedSymbol;

          return (
            <button
              key={stock.symbol}
              onClick={() => {
                setSelectedSymbol(stock.symbol);
                setTradeQty(10);
              }}
              className={`p-3.5 rounded-xl border text-left transition-all ${
                isSelected
                  ? 'bg-viet-dark-card border-viet-yellow shadow-[0_4px_12px_rgba(255,208,0,0.1)]'
                  : 'bg-zinc-950/80 border-viet-dark-border hover:border-zinc-800 hover:bg-zinc-900/60'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-black tracking-wide text-zinc-100 uppercase">{stock.symbol}</span>
                {getSymmetryIcon(changeRatio)}
              </div>
              <div className="text-sm font-black font-mono text-zinc-200">
                {stock.price.toLocaleString('vi-VN')}
              </div>
              <span className="text-[9px] text-zinc-500 truncate block mt-0.5">{stock.name}</span>
            </button>
          );
        })}
      </div>

      {/* Main Grid: Chart & Trade Terminal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: High Fidelity Chart */}
        <div className="lg:col-span-2 bg-viet-dark-card border border-viet-dark-border rounded-xl p-5 shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-viet-dark-border">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-zinc-100">{selectedStock.name}</h3>
                <span className="text-[10px] font-mono text-viet-yellow bg-zinc-900 px-2 py-0.5 border border-viet-dark-border rounded uppercase">
                  Sàn HOSE · {selectedStock.symbol}
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 mt-0.5">Biểu đồ biến động giá thời gian thực phản ứng với World State.</p>
            </div>
            <div className="text-right">
              <span className="text-lg font-black font-mono text-zinc-100">
                {selectedStock.price.toLocaleString('vi-VN')} <span className="text-[10px] text-zinc-400">VND</span>
              </span>
            </div>
          </div>

          {/* Recharts Area Frame */}
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FFD000" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#FFD000" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#52525b" fontSize={10} tickLine={false} />
                <YAxis domain={['auto', 'auto']} stroke="#52525b" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0D0D12', borderColor: '#1E1E28', borderRadius: '8px' }}
                  labelStyle={{ color: '#a1a1aa', fontSize: '10px' }}
                  itemStyle={{ color: '#FFD000', fontSize: '12px', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="value" stroke="#FFD000" strokeWidth={2.5} fillOpacity={1} fill="url(#colorPrice)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right 1 Col: Trade Order panel */}
        <div className="bg-viet-dark-card border border-viet-dark-border rounded-xl p-5 shadow-[0_4px_24px_rgba(0,0,0,0.5)] flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <ShoppingBag className="w-4 h-4 text-viet-yellow" /> Khớp Lệnh Giao Dịch
            </h3>

            {/* Buy/Sell Toggles */}
            <div className="grid grid-cols-2 gap-2 bg-black/60 p-1 rounded-lg mb-4 border border-viet-dark-border">
              <button
                onClick={() => { setTradeType('BUY'); setTradeResult(null); }}
                className={`py-1.5 text-xs font-bold rounded-md transition-all ${
                  tradeType === 'BUY'
                    ? 'bg-viet-red text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                MUA (Long)
              </button>
              <button
                onClick={() => { setTradeType('SELL'); setTradeResult(null); }}
                className={`py-1.5 text-xs font-bold rounded-md transition-all ${
                  tradeType === 'SELL'
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                BÁN (Short)
              </button>
            </div>

            {/* Quantity selection panel */}
            <div className="space-y-4">
              <div>
                <label className="text-[10px] text-zinc-500 font-bold uppercase block mb-1">Số Lượng Cổ Phiếu</label>
                <div className="flex items-center bg-black/60 rounded-lg border border-viet-dark-border px-3 py-1.5">
                  <input
                    type="number"
                    min={1}
                    value={tradeQty}
                    onChange={(e) => setTradeQty(Math.max(1, parseInt(e.target.value) || 0))}
                    className="bg-transparent border-none outline-none flex-1 text-sm font-mono text-zinc-100 font-bold"
                  />
                  <span className="text-xs text-zinc-500 font-semibold font-mono">CP</span>
                </div>
              </div>

              {/* Estimate values */}
              <div className="bg-black/40 border border-viet-dark-border rounded-lg p-3 space-y-2.5 text-xs font-medium">
                <div className="flex justify-between">
                  <span className="text-zinc-500">Đơn giá:</span>
                  <span className="font-mono text-zinc-300">{selectedStock.price.toLocaleString('vi-VN')} VND</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Tổng thanh toán:</span>
                  <span className="font-mono text-viet-yellow font-black">
                    {(selectedStock.price * tradeQty).toLocaleString('vi-VN')} VND
                  </span>
                </div>
                {heldItem && (
                  <div className="flex justify-between border-t border-viet-dark-border/60 pt-2 text-[11px]">
                    <span className="text-zinc-500">Đang nắm giữ:</span>
                    <span className="font-mono text-emerald-500">
                      {heldItem.quantity} CP (Giá vốn: {heldItem.avgBuyPrice.toLocaleString('vi-VN')})
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {/* Feedback Notifications */}
            {tradeResult && (
              <div className={`p-2.5 rounded text-[11px] font-semibold text-center ${
                tradeResult.success 
                  ? 'bg-emerald-950/40 border border-emerald-500/20 text-emerald-400' 
                  : 'bg-viet-red-dark/30 border border-viet-red/20 text-viet-red'
              }`}>
                {tradeResult.message}
              </div>
            )}

            {/* Buy execution button */}
            <button
              onClick={handleExecuteTrade}
              className={`w-full py-2.5 rounded-lg text-xs font-black tracking-wide text-white uppercase transition-all ${
                tradeType === 'BUY'
                  ? 'bg-viet-red hover:bg-viet-red-hover shadow-[0_4px_12px_rgba(226,26,34,0.3)]'
                  : 'bg-zinc-800 hover:bg-zinc-700'
              }`}
            >
              Xác Nhận Đặt Lệnh
            </button>
          </div>
        </div>
      </div>

      {/* Portfolio Holdings Table Card */}
      <div className="bg-viet-dark-card border border-viet-dark-border rounded-xl p-5 shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
            Danh Mục Tài Sản Sở Hữu (My Portfolio Holdings)
          </h3>
          <span className="text-[10px] text-zinc-500 font-mono">Tổng: {playerPortfolio.length} hạng mục</span>
        </div>

        {playerPortfolio.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-zinc-400">
              <thead className="bg-black/40 border-b border-viet-dark-border text-zinc-500 text-[10px] font-bold uppercase tracking-wider">
                <tr>
                  <th className="p-3">Mã CP</th>
                  <th className="p-3">Số Lượng</th>
                  <th className="p-3">Giá Vốn TB</th>
                  <th className="p-3">Giá Hiện Tại</th>
                  <th className="p-3">Tổng Giá Trị</th>
                  <th className="p-3 text-right">Lãi/Lỗ tạm tính</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-viet-dark-border">
                {playerPortfolio.map((item) => {
                  const currentValue = item.quantity * item.currentPrice;
                  const costValue = item.quantity * item.avgBuyPrice;
                  const profitVal = currentValue - costValue;
                  const profitPct = ((item.currentPrice - item.avgBuyPrice) / item.avgBuyPrice) * 100;

                  return (
                    <tr key={item.id} className="hover:bg-zinc-900/20 transition-all font-mono">
                      <td className="p-3 font-bold text-zinc-100">{item.symbol}</td>
                      <td className="p-3">{item.quantity} CP</td>
                      <td className="p-3">{item.avgBuyPrice.toLocaleString('vi-VN')} đ</td>
                      <td className="p-3">{item.currentPrice.toLocaleString('vi-VN')} đ</td>
                      <td className="p-3 font-black text-zinc-200">{currentValue.toLocaleString('vi-VN')} đ</td>
                      <td className={`p-3 text-right font-bold ${
                        profitVal >= 0 ? 'text-emerald-500' : 'text-red-500'
                      }`}>
                        {profitVal >= 0 ? '+' : ''}{profitVal.toLocaleString('vi-VN')} đ ({profitVal >= 0 ? '+' : ''}{profitPct.toFixed(1)}%)
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-zinc-500 italic text-center py-8">
            Bạn chưa nắm giữ cổ phiếu nào. Hãy sử dụng 100,000,000 VND ảo để giao dịch mã HOSE đầu tiên!
          </p>
        )}
      </div>
    </div>
  );
};
export default MarketSimulator;
