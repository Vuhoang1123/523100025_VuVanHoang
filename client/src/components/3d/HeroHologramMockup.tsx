'use client';

import React, { useState } from 'react';
import { Bot, Sparkles, CheckCircle, Zap, Calculator, Atom, FlaskConical, Languages, Camera, ArrowUpRight } from 'lucide-react';
import MathMarkdown from '@/components/MathMarkdown';
import Link from 'next/link';

export default function HeroHologramMockup() {
  const [activeTab, setActiveTab] = useState<'math' | 'physics' | 'chemistry' | 'english'>('math');

  const demoCases = {
    math: {
      subject: 'Toán Học 12',
      topic: 'Cực Trị Hàm Số Bậc Ba',
      badgeColor: 'from-blue-600 to-cyan-500',
      icon: Calculator,
      question: 'Tìm điểm cực đại của đồ thị hàm số: $y = x^3 - 3x + 2$',
      steps: [
        'Tính đạo hàm: $y\' = 3x^2 - 3 = 0 \\Leftrightarrow x = \\pm 1$',
        'Xét dấu $y\'$: Đổi dấu từ (+) sang (-) khi qua $x = -1$',
        'Kết luận: Điểm cực đại là $x = -1$, giá trị cực đại $y(-1) = 4$'
      ],
      xp: '+50 XP',
      streakBonus: '🔥 Chuỗi 7 Ngày'
    },
    physics: {
      subject: 'Vật Lý 12',
      topic: 'Dao Động Điều Hòa',
      badgeColor: 'from-amber-500 to-orange-600',
      icon: Atom,
      question: 'Vật dao động: $x = 4\\cos(10\\pi t + \\pi/3)$ (cm). Xác định chu kỳ $T$ và pha ban đầu $\\varphi$?',
      steps: [
        'Tần số góc: $\\omega = 10\\pi\\text{ rad/s}$',
        'Chu kỳ dao động: $T = \\frac{2\\pi}{\\omega} = \\frac{2\\pi}{10\\pi} = 0.2\\text{ s}$',
        'Pha ban đầu: $\\varphi = \\pi/3\\text{ rad}$ (tại $t=0$)'
      ],
      xp: '+50 XP',
      streakBonus: '⚡ Tinh thông Vật Lý'
    },
    chemistry: {
      subject: 'Hóa Học 11',
      topic: 'Độ pH & Cân Bằng Ion',
      badgeColor: 'from-emerald-500 to-teal-600',
      icon: FlaskConical,
      question: 'Tính giá trị $\\text{pH}$ của dung dịch có nồng độ ion $[H^+] = 2 \\times 10^{-3}\\text{ M}$?',
      steps: [
        'Công thức tính $\\text{pH} = -\\log[H^+]$',
        'Áp dụng: $\\text{pH} = -\\log(2 \\times 10^{-3}) = 3 - \\log 2$',
        'Kết quả: $\\text{pH} \\approx 2.70$ (Dung dịch có tính axit mạnh)'
      ],
      xp: '+50 XP',
      streakBonus: '🧪 Siêu sao Hóa học'
    },
    english: {
      subject: 'Tiếng Anh 12',
      topic: 'Inversion (Đảo Ngữ)',
      badgeColor: 'from-pink-500 to-purple-600',
      icon: Languages,
      question: 'Viết lại câu với "Hardly": "As soon as he arrived, the bell rang."',
      steps: [
        'Cấu trúc: Hardly + had + S + V(p.p) + when + S + V(past)',
        'Đảo trợ động từ "had" lên trước chủ ngữ "he"',
        'Đáp án chuẩn: "Hardly had he arrived when the bell rang."'
      ],
      xp: '+50 XP',
      streakBonus: '🌟 Bậc thầy Ngữ pháp'
    }
  };

  const currentCase = demoCases[activeTab];
  const CurrentIcon = currentCase.icon;

  return (
    <div className="relative w-full max-w-[500px] mx-auto select-none preserve-3d group">
      {/* Ambient Multi-layer Halo Glow */}
      <div className="absolute -inset-1 rounded-[32px] bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 opacity-40 blur-2xl group-hover:opacity-60 transition-opacity duration-700 -z-10" />

      {/* Cyber-Glass Card Container */}
      <div className="relative glass-cyber rounded-[28px] border border-white/20 p-5 sm:p-6 shadow-2xl space-y-4 backdrop-blur-2xl">
        
        {/* Top Window Bar: Traffic Lights & Status */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-rose-500/80 shadow-xs shadow-rose-500/50" />
            <span className="w-3 h-3 rounded-full bg-amber-500/80 shadow-xs shadow-amber-500/50" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/80 shadow-xs shadow-emerald-500/50" />
            <span className="text-[11px] font-mono text-purple-200/60 ml-2">StudyAI Tutor v3.0</span>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-extrabold shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>AI Đang Trực Tuyến</span>
          </div>
        </div>

        {/* Subject Switcher Tabs */}
        <div className="grid grid-cols-4 gap-1.5 p-1 bg-slate-950/60 rounded-2xl border border-white/10">
          {(['math', 'physics', 'chemistry', 'english'] as const).map((tab) => {
            const isSelected = activeTab === tab;
            const item = demoCases[tab];
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                type="button"
                className={`py-1.5 px-2 rounded-xl text-[11px] font-bold transition-all flex items-center justify-center gap-1 ${
                  isSelected
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md border border-purple-400/40 scale-105'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>{item.subject.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>

        {/* Question Header Pill & Photo Tag */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className={`inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-white px-3 py-1 rounded-full bg-gradient-to-r ${currentCase.badgeColor} shadow-md`}>
              <CurrentIcon className="w-3.5 h-3.5" />
              {currentCase.subject} • {currentCase.topic}
            </span>

            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-cyan-300 bg-cyan-950/60 px-2.5 py-0.5 rounded-full border border-cyan-500/40">
              <Camera className="w-3 h-3 text-cyan-400" />
              Ảnh Đề Thi
            </span>
          </div>

          {/* Question Text with KaTeX */}
          <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-white/15 text-white text-xs sm:text-sm font-bold leading-relaxed shadow-inner">
            <MathMarkdown content={currentCase.question} className="markdown-dark text-xs sm:text-sm" />
          </div>
        </div>

        {/* AI Step-by-step Solution */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-xs">
            <span className="font-extrabold text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" />
              AI Robot Hướng Dẫn Từng Bước:
            </span>
            <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
              <CheckCircle className="w-3 h-3" /> Chuẩn GD&ĐT
            </span>
          </div>

          <div className="space-y-2">
            {currentCase.steps.map((step, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-xl bg-purple-950/40 border border-purple-500/20 text-xs text-purple-100 font-medium flex items-start gap-2 leading-relaxed"
              >
                <span className="w-4 h-4 rounded-full bg-purple-500/30 text-purple-300 text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5 border border-purple-400/30">
                  {idx + 1}
                </span>
                <div className="flex-1 overflow-x-auto">
                  <MathMarkdown content={step} className="markdown-dark text-xs" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Gamified Reward Bar */}
        <div className="pt-2 border-t border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-black text-amber-300 bg-amber-500/20 px-2.5 py-1 rounded-full border border-amber-500/30 flex items-center gap-1">
              <Zap className="w-3 h-3 fill-amber-400" /> {currentCase.xp}
            </span>
            <span className="text-[10px] font-extrabold text-slate-300 hidden sm:inline">
              {currentCase.streakBonus}
            </span>
          </div>

          <Link
            href="/subjects"
            className="text-[11px] font-extrabold text-cyan-300 hover:text-white flex items-center gap-1 bg-cyan-950/60 hover:bg-cyan-900/80 px-3 py-1.5 rounded-xl border border-cyan-500/40 transition-all hover:scale-105"
          >
            Học Thử Miễn Phí <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>

      </div>
    </div>
  );
}

