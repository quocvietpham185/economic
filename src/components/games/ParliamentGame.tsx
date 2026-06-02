/**
 * QUỐC HỘI GAME (Parliament)
 * Economic policy decision game
 */

import React, { useState } from 'react';
import { useNationalStore, POLICY_QUESTIONS } from '../store/nationalStore';
import { useGameContext } from './GameContainer';
import { useGameStore } from '../store/useGameStore';

interface ParliamentGameProps {
  onGameEnd?: (score: number, xp: number) => void;
}

export const ParliamentGame: React.FC<ParliamentGameProps> = ({ onGameEnd }) => {
  const game = useNationalStore((s) => s.game);
  const startGame = useNationalStore((s) => s.startGame);
  const choosePolicyOption = useNationalStore((s) => s.choosePolicyOption);
  const skipQuestion = useNationalStore((s) => s.skipQuestion);
  const endGame = useNationalStore((s) => s.endGame);
  const gameContext = useGameContext();
  const globalStore = useGameStore();

  const [showResults, setShowResults] = useState(false);

  if (!game) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-6">
        <div className="max-w-2xl text-center">
          <h1 className="text-5xl font-bold text-amber-400 mb-4">🏛️ Quốc Hội - Quyết định chính sách</h1>
          <p className="text-slate-300 mb-8 text-lg">
            Bạn là nhà kinh tế trưởng. Quyết định chính sách sẽ ảnh hưởng đến nền kinh tế toàn quốc.
          </p>
          <button
            onClick={() => {
              startGame();
              globalStore.addXP(25, 'Bắt đầu trò chơi Quốc Hội');
            }}
            className="px-12 py-4 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg text-xl transition"
          >
            ✅ Bắt đầu
          </button>
        </div>
      </div>
    );
  }

  const currentPolicy = POLICY_QUESTIONS[game.currentQuestion];
  const isGameOver = game.gameStatus === 'completed';

  if (isGameOver) {
    const metrics = game.outcomes;
    const score = game.finalScore;

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-amber-400 mb-4">🎯 Kết thúc nhiệm kỳ</h1>
            <p className="text-slate-300">Kết quả kinh tế dưới chính sách của bạn</p>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-8">
            {/* Metrics */}
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
              <h2 className="text-xl font-bold text-slate-100 mb-4">📊 Chỉ số kinh tế</h2>

              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-slate-700 rounded">
                  <p className="text-slate-300">GDP</p>
                  <p className={`font-bold ${metrics.gdp > 6 ? 'text-emerald-400' : 'text-orange-400'}`}>
                    {metrics.gdp.toFixed(1)}%
                  </p>
                </div>

                <div className="flex justify-between items-center p-3 bg-slate-700 rounded">
                  <p className="text-slate-300">Lạm phát</p>
                  <p className={`font-bold ${metrics.inflation < 3 ? 'text-emerald-400' : 'text-orange-400'}`}>
                    {metrics.inflation.toFixed(1)}%
                  </p>
                </div>

                <div className="flex justify-between items-center p-3 bg-slate-700 rounded">
                  <p className="text-slate-300">Thất nghiệp</p>
                  <p className={`font-bold ${metrics.unemployment < 3 ? 'text-emerald-400' : 'text-orange-400'}`}>
                    {metrics.unemployment.toFixed(1)}%
                  </p>
                </div>

                <div className="flex justify-between items-center p-3 bg-slate-700 rounded">
                  <p className="text-slate-300">Bất bình đẳng (Gini)</p>
                  <p className={`font-bold ${metrics.inequality < 40 ? 'text-emerald-400' : 'text-orange-400'}`}>
                    {metrics.inequality.toFixed(0)}
                  </p>
                </div>

                <div className="flex justify-between items-center p-3 bg-slate-700 rounded">
                  <p className="text-slate-300">Sự ủng hộ công chúng</p>
                  <p className={`font-bold ${metrics.publicApproval > 60 ? 'text-emerald-400' : 'text-orange-400'}`}>
                    {metrics.publicApproval.toFixed(0)}%
                  </p>
                </div>
              </div>
            </div>

            {/* Score & Performance */}
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 flex flex-col justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-100 mb-4">🏆 Kết quả</h2>

                <div className="mb-6 p-6 bg-slate-700 rounded-lg text-center border-2 border-amber-600">
                  <p className="text-slate-400 text-sm mb-2">Điểm số</p>
                  <p className="text-5xl font-bold text-amber-400">{score}</p>
                </div>

                <div className="mb-6 p-4 bg-slate-700 rounded-lg text-center border-2 border-blue-600">
                  <p className="text-slate-400 text-sm mb-1">XP nhận được</p>
                  <p className="text-3xl font-bold text-blue-400">+{game.finalXP}</p>
                </div>
              </div>

              {/* Performance Assessment */}
              <div className="text-sm text-slate-300 p-4 bg-slate-900/50 rounded">
                <p className="font-bold text-amber-400 mb-2">📋 Đánh giá:</p>
                {score > 80 && <p>✅ Xuất sắc! Nền kinh tế phát triển bền vững.</p>}
                {score > 60 && score <= 80 && <p>👍 Tốt! Bạn cân bằng tốt giữa tăng trưởng và công bằng.</p>}
                {score > 40 && score <= 60 && <p>⚠️ Trung bình. Còn cần cải thiện chính sách.</p>}
                {score <= 40 && <p>❌ Yếu. Nền kinh tế gặp khó khăn.</p>}
              </div>
            </div>
          </div>

          {/* Decisions made */}
          {game.decisions.length > 0 && (
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 mb-8">
              <h2 className="text-xl font-bold text-slate-100 mb-4">📝 Quyết định của bạn</h2>

              <div className="space-y-3">
                {game.decisions.map((dec, idx) => {
                  const policy = POLICY_QUESTIONS.find((p) => p.id === dec.policyId);
                  return (
                    <div key={idx} className="p-3 bg-slate-700 rounded">
                      <p className="text-slate-300 font-bold">{idx + 1}. {policy?.question}</p>
                      <p className="text-emerald-400 text-sm mt-1">{dec.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <button
            onClick={() => {
              useNationalStore.getState().resetGame();
              onGameEnd?.(score, game.finalXP);
            }}
            className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-4 rounded-lg text-lg transition"
          >
            ✅ Xong
          </button>
        </div>
      </div>
    );
  }

  if (!currentPolicy) {
    return null;
  }

  const progressPercent = ((game.currentQuestion + 1) / POLICY_QUESTIONS.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-3xl font-bold text-amber-400">🏛️ Quốc Hội</h1>
            <p className="text-slate-300 text-lg">
              Câu hỏi {game.currentQuestion + 1} / {POLICY_QUESTIONS.length}
            </p>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-slate-700 rounded-full h-3 mb-4">
            <div
              className="bg-amber-600 h-3 rounded-full transition-all"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>

          {/* Current Metrics Preview */}
          <div className="grid grid-cols-5 gap-2 text-xs">
            <div className="bg-slate-800 p-2 rounded">
              <p className="text-slate-400">GDP</p>
              <p className={`font-bold ${game.outcomes.gdp > 6 ? 'text-emerald-400' : 'text-orange-400'}`}>
                {game.outcomes.gdp.toFixed(1)}%
              </p>
            </div>
            <div className="bg-slate-800 p-2 rounded">
              <p className="text-slate-400">Lạm phát</p>
              <p className={`font-bold ${game.outcomes.inflation < 3 ? 'text-emerald-400' : 'text-orange-400'}`}>
                {game.outcomes.inflation.toFixed(1)}%
              </p>
            </div>
            <div className="bg-slate-800 p-2 rounded">
              <p className="text-slate-400">Thất nghiệp</p>
              <p className={`font-bold ${game.outcomes.unemployment < 3 ? 'text-emerald-400' : 'text-orange-400'}`}>
                {game.outcomes.unemployment.toFixed(1)}%
              </p>
            </div>
            <div className="bg-slate-800 p-2 rounded">
              <p className="text-slate-400">Bất bình đẳng</p>
              <p className={`font-bold ${game.outcomes.inequality < 40 ? 'text-emerald-400' : 'text-orange-400'}`}>
                {game.outcomes.inequality.toFixed(0)}
              </p>
            </div>
            <div className="bg-slate-800 p-2 rounded">
              <p className="text-slate-400">Ủng hộ</p>
              <p className={`font-bold ${game.outcomes.publicApproval > 60 ? 'text-emerald-400' : 'text-orange-400'}`}>
                {game.outcomes.publicApproval.toFixed(0)}%
              </p>
            </div>
          </div>
        </div>

        {/* Question */}
        <div className="bg-slate-800 border-2 border-amber-600 rounded-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-slate-100 mb-4">{currentPolicy.question}</h2>
          <p className="text-slate-400 italic">Lựa chọn này sẽ ảnh hưởng đến nền kinh tế như thế nào?</p>
        </div>

        {/* Options */}
        <div className="space-y-4 mb-8">
          {currentPolicy.options.map((option, idx) => (
            <button
              key={idx}
              onClick={() => {
                const result = choosePolicyOption(currentPolicy.id, idx);
                if (result.success) {
                  globalStore.addXP(20, `Quyết định chính sách: ${option.label}`);
                  setTimeout(() => {
                    // Auto scroll for next question
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }, 500);
                }
              }}
              className="w-full text-left bg-slate-800 border-2 border-slate-700 hover:border-amber-600 rounded-lg p-6 transition group"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="text-lg font-bold text-slate-100 group-hover:text-amber-400 mb-2 transition">
                    {String.fromCharCode(65 + idx)}. {option.label}
                  </p>
                  <p className="text-sm text-slate-400">{option.description}</p>

                  {/* Impact Preview */}
                  <div className="mt-4 text-xs text-slate-400 grid grid-cols-2 gap-2">
                    {option.economicImpact.gdp && (
                      <p className={option.economicImpact.gdp > 0 ? 'text-emerald-400' : 'text-orange-400'}>
                        📊 GDP {option.economicImpact.gdp > 0 ? '+' : ''}{option.economicImpact.gdp}%
                      </p>
                    )}
                    {option.economicImpact.inflation && (
                      <p className={option.economicImpact.inflation > 0 ? 'text-orange-400' : 'text-emerald-400'}>
                        💹 Lạm phát {option.economicImpact.inflation > 0 ? '+' : ''}{option.economicImpact.inflation}%
                      </p>
                    )}
                    {option.economicImpact.unemployment && (
                      <p className={option.economicImpact.unemployment > 0 ? 'text-orange-400' : 'text-emerald-400'}>
                        💼 Thất nghiệp {option.economicImpact.unemployment > 0 ? '+' : ''}{option.economicImpact.unemployment}%
                      </p>
                    )}
                    {option.economicImpact.publickApproval && (
                      <p className={option.economicImpact.publickApproval > 0 ? 'text-emerald-400' : 'text-orange-400'}>
                        🤝 Ủng hộ {option.economicImpact.publickApproval > 0 ? '+' : ''}{option.economicImpact.publickApproval}%
                      </p>
                    )}
                  </div>
                </div>
                <div className="ml-4 text-2xl group-hover:scale-110 transition">→</div>
              </div>
            </button>
          ))}
        </div>

        {/* Skip Button */}
        <button
          onClick={() => {
            skipQuestion();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="w-full py-3 bg-slate-700 hover:bg-slate-600 text-slate-300 font-bold rounded-lg transition"
        >
          ⏭️ Bỏ qua câu hỏi này
        </button>
      </div>
    </div>
  );
};
