import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
import { GraduationCap, Award, BookOpen, AlertTriangle } from 'lucide-react';

export const AIMentor: React.FC = () => {
  const { activeMentorRule, mentorFeedbackMessage, dismissMentor, addXP } = useGameStore();
  const [hasAbsorbed, setHasAbsorbed] = useState(false);

  if (!activeMentorRule) return null;

  const isBias = activeMentorRule.group === 'TÂM LÝ HÀNH VI';
  
  const handleAbsorb = () => {
    if (!hasAbsorbed) {
      addXP(100, `Học thuyết: ${activeMentorRule.name}`);
      setHasAbsorbed(true);
      setTimeout(() => {
        setHasAbsorbed(false);
        dismissMentor();
      }, 1200);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 30 }}
          transition={{ type: 'spring', damping: 25, stiffness: 180 }}
          className="bg-viet-dark-card border border-viet-dark-border rounded-2xl w-full max-w-2xl overflow-hidden shadow-[0_0_50px_rgba(226,26,34,0.15)] flex flex-col md:flex-row"
        >
          {/* Avatar Panel */}
          <div className="bg-gradient-to-b from-viet-red-dark/30 to-black p-6 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-viet-dark-border w-full md:w-56 text-center shrink-0">
            {/* Animated Hologram Mentor Avatar */}
            <div className="relative w-28 h-28 mb-4">
              <motion.div
                animate={{ 
                  scale: [1, 1.05, 1],
                  rotate: [0, 5, -5, 0],
                }}
                transition={{ 
                  duration: 6, 
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="w-full h-full rounded-full border-2 border-viet-yellow/50 bg-black/60 flex items-center justify-center shadow-[0_0_20px_rgba(255,208,0,0.2)] overflow-hidden"
              >
                {/* Custom SVG Holographic Mentor Face */}
                <svg className="w-16 h-16" viewBox="0 0 64 64" fill="none">
                  {/* Head */}
                  <rect x="16" y="16" width="32" height="32" rx="16" stroke={isBias ? "#FFD000" : "#E21A22"} strokeWidth="2" fill="rgba(0,0,0,0.5)" />
                  {/* Eyes */}
                  <motion.circle 
                    cx="24" 
                    cy="28" 
                    r="3" 
                    fill={isBias ? "#FFD000" : "#E21A22"} 
                    animate={isBias ? { r: [3, 1, 3] } : { cy: [28, 27, 28] }}
                    transition={{ repeat: Infinity, duration: 4 }}
                  />
                  <motion.circle 
                    cx="40" 
                    cy="28" 
                    r="3" 
                    fill={isBias ? "#FFD000" : "#E21A22"}
                    animate={isBias ? { r: [3, 1, 3] } : { cy: [28, 27, 28] }}
                    transition={{ repeat: Infinity, duration: 4 }}
                  />
                  {/* Glasses/Holo mask */}
                  <path d="M18 28 H46" stroke="#FFD000" strokeWidth="1" strokeDasharray="2 2" />
                  {/* Mouth - Speak waves */}
                  <motion.path
                    d="M26 38 Q32 42 38 38"
                    stroke={isBias ? "#FFD000" : "#E21A22"}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    animate={{ d: ["M26 38 Q32 36 38 38", "M26 38 Q32 44 38 38", "M26 38 Q32 36 38 38"] }}
                    transition={{ repeat: Infinity, duration: 0.8 }}
                  />
                </svg>
              </motion.div>
              {/* Scanline indicator */}
              <motion.div 
                animate={{ y: [0, 112, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                className="absolute left-0 right-0 h-[2px] bg-viet-yellow/40 blur-[1px]"
              />
            </div>
            
            <span className="text-sm font-semibold tracking-wider text-viet-yellow uppercase block mb-1">
              AI Mentor Trí Việt
            </span>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-black/40 border border-viet-dark-border text-[11px] text-zinc-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              ONLINE · PHÂN TÍCH NHÂN QUẢ
            </div>
          </div>

          {/* Lesson Content Panel */}
          <div className="p-6 flex-1 flex flex-col justify-between">
            <div>
              {/* Header */}
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    {isBias ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-viet-yellow uppercase bg-viet-yellow-dark/20 border border-viet-yellow/30 px-2 py-0.5 rounded">
                        <AlertTriangle className="w-3.5 h-3.5" /> BẪY TÂM LÝ HÀNH VI
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-viet-red uppercase bg-viet-red-dark/20 border border-viet-red/30 px-2 py-0.5 rounded">
                        <GraduationCap className="w-3.5 h-3.5" /> LUẬT NHÂN QUẢ KINH TẾ
                      </span>
                    )}
                    <span className="text-zinc-500 text-xs font-mono">{activeMentorRule.id}</span>
                  </div>
                  <h3 className="text-lg font-bold text-zinc-100 leading-snug">
                    {activeMentorRule.name}
                  </h3>
                </div>
              </div>

              {/* Alert prompt */}
              <div className="bg-viet-dark-accent border-l-2 border-viet-red p-3 rounded-r mb-4">
                <p className="text-xs text-zinc-300 italic leading-relaxed">
                  "{mentorFeedbackMessage}"
                </p>
              </div>

              {/* Theoretical Excerpt */}
              <div className="mb-6">
                <h4 className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-viet-yellow" /> CƠ SỞ LÝ THUYẾT NỀN TẢNG
                </h4>
                <div className="bg-black/40 border border-viet-dark-border rounded-lg p-3 max-h-[160px] overflow-y-auto">
                  <p className="text-xs text-zinc-400 leading-relaxed font-sans mb-2">
                    {activeMentorRule.lesson_excerpt}
                  </p>
                  <div className="text-[10px] text-viet-yellow/70 font-mono text-right">
                    — {activeMentorRule.lesson_source_citation}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Panel Actions */}
            <div className="flex items-center justify-between border-t border-viet-dark-border pt-4 mt-2">
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-500">Thẻ thưởng:</span>
                <span className="text-[11px] font-mono text-viet-yellow bg-zinc-900 border border-viet-dark-border px-2 py-0.5 rounded">
                  {activeMentorRule.knowledge_card_reward || 'KNOWLEDGE_BOOST'}
                </span>
              </div>

              <button
                onClick={handleAbsorb}
                disabled={hasAbsorbed}
                className={`relative overflow-hidden inline-flex items-center gap-1.5 px-4 py-2 rounded-lg font-medium text-xs transition-all ${
                  hasAbsorbed
                    ? 'bg-emerald-600 text-white cursor-default'
                    : 'bg-viet-red hover:bg-viet-red-hover text-white shadow-[0_4px_12px_rgba(226,26,34,0.3)]'
                }`}
              >
                {hasAbsorbed ? (
                  <>
                    <Award className="w-4 h-4 animate-bounce" /> ĐÃ HẤP THU +100 XP!
                  </>
                ) : (
                  <>
                    <BookOpen className="w-4 h-4" /> ĐỌC & TIẾP THU LÝ THUYẾT
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
export default AIMentor;
