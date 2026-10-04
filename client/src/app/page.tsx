'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Calculator,
  Atom,
  FlaskConical,
  Languages,
  CheckCircle2,
  ArrowRight,
  Bot,
  Sparkles,
  Trophy,
  Award,
  Zap,
  Star,
  Flame,
  Clock,
  Target,
  CheckCircle,
  HelpCircle,
  RefreshCw,
  GraduationCap,
  PlayCircle,
  Camera,
  Cpu,
  Layers,
  ShieldCheck
} from 'lucide-react';
import { formatMathText } from '@/lib/formatMath';
import MathMarkdown from '@/components/MathMarkdown';
import api from '@/lib/api';
import Hero3DScene from '@/components/3d/Hero3DScene';
import Card3D from '@/components/3d/Card3D';

export default function LandingPage() {
  const [selectedGrade, setSelectedGrade] = useState<number | 'all'>('all');
  const [activeQuizSubject, setActiveQuizSubject] = useState<'math' | 'physics' | 'chemistry' | 'english'>('math');
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState<boolean>(false);
  const [liveQuizzes, setLiveQuizzes] = useState<Record<string, any>>({});

  useEffect(() => {
    const fetchQuickQuizzes = async () => {
      try {
        const res = await api.get('/subjects/quick-quiz');
        if (res.data?.quizzes) {
          setLiveQuizzes(res.data.quizzes);
        }
      } catch (err) {
        // Fallback to static sampleQuizzes
      }
    };
    fetchQuickQuizzes();
  }, []);

  // Sample interactive quick quiz questions for students to try right on landing page
  const sampleQuizzes = {
    math: {
      subject: 'Toán Học - Lớp 12',
      badge: 'Đại Số & Cực Trị',
      question: 'Cho hàm số $y = x^3 - 3x + 2$. Điểm cực đại của đồ thị hàm số là:',
      options: [
        'A. $x = 1$',
        'B. $x = -1$',
        'C. $x = 0$',
        'D. $x = 2$'
      ],
      correct: 1,
      explanation: 'Ta có $y\' = 3x^2 - 3 = 0 \\Leftrightarrow x = \\pm 1$. Bảng biến thiên cho thấy tại $x = -1$ đạo hàm đổi dấu từ (+) sang (-), do đó $x = -1$ là điểm cực đại.'
    },
    physics: {
      subject: 'Vật Lý - Lớp 12',
      badge: 'Dao Động Điều Hòa',
      question: 'Một vật dao động điều hòa với phương trình $x = 5\\cos(10\\pi t + \\pi/3)$ (cm). Tần số góc $\\omega$ của dao động là:',
      options: [
        'A. $5\\text{ rad/s}$',
        'B. $10\\pi\\text{ rad/s}$',
        'C. $\\pi/3\\text{ rad/s}$',
        'D. $10\\text{ rad/s}$'
      ],
      correct: 1,
      explanation: 'Phương trình tổng quát $x = A\\cos(\\omega t + \\varphi)$. Đối chiếu phương trình ta có tần số góc $\\omega = 10\\pi\\text{ rad/s}$.'
    },
    chemistry: {
      subject: 'Hóa Học - Lớp 11',
      badge: 'Cân Bằng Hóa Học',
      question: 'Dung dịch chứa nồng độ $[H^+] = 10^{-4}\\text{ M}$ có giá trị $\\text{pH}$ bằng bao nhiêu?',
      options: [
        'A. $\\text{pH} = 4$',
        'B. $\\text{pH} = 10$',
        'C. $\\text{pH} = 14$',
        'D. $\\text{pH} = 7$'
      ],
      correct: 0,
      explanation: 'Công thức tính $\\text{pH} = -\\log[H^+] = -\\log(10^{-4}) = 4$. Dung dịch có tính axit.'
    },
    english: {
      subject: 'Tiếng Anh - Lớp 12',
      badge: 'Grammar - Conditionals',
      question: 'If I ______ enough money, I would buy a new laptop for my online studies.',
      options: [
        'A. have',
        'B. had',
        'C. will have',
        'D. have had'
      ],
      correct: 1,
      explanation: 'Đây là câu điều kiện loại 2 (giả định trái ngược với hiện tại). Cấu trúc: If + S + V(past simple), S + would + V(bare). Do đó chọn "had".'
    }
  };

  const targetQuiz = liveQuizzes[activeQuizSubject] || sampleQuizzes[activeQuizSubject];
  const currentQuiz = (targetQuiz && Array.isArray(targetQuiz.options) && targetQuiz.options.length > 0)
    ? targetQuiz
    : sampleQuizzes[activeQuizSubject];

  const handleSelectAnswer = (index: number) => {
    setSelectedOption(index);
    setShowExplanation(true);
  };

  const resetQuiz = (subject: 'math' | 'physics' | 'chemistry' | 'english') => {
    setActiveQuizSubject(subject);
    setSelectedOption(null);
    setShowExplanation(false);
  };

  return (
    <div className="space-y-16 pb-20 overflow-x-hidden font-sans">
      
      {/* 🚀 TOP TICKER - LIVE GAMIFICATION METRICS */}
      <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 text-white text-xs py-2.5 border-b border-purple-800/40 shadow-inner">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center justify-center gap-2 mx-auto sm:mx-0 font-bold text-purple-200">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-emerald-400 font-extrabold">12,480+</span> Học sinh đang làm bài tập & ôn luyện hôm nay
          </div>
          
          <div className="hidden md:flex items-center gap-6 font-semibold text-slate-300">
            <span className="flex items-center gap-1.5"><Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> Chuỗi học trung bình: 7 Ngày</span>
            <span className="flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-purple-400 fill-purple-400" /> +500 XP Đổi Huy Chương</span>
            <span className="flex items-center gap-1.5"><Bot className="w-3.5 h-3.5 text-cyan-400" /> AI Giải Đáp Tức Thì 24/7</span>
          </div>
        </div>
      </div>

      {/* 🌟 HERO SECTION - HIGH-ENERGY GAMIFIED HERO */}
      <section className="relative overflow-hidden pt-8 pb-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-slate-950 via-indigo-950 to-slate-900 text-white rounded-b-3xl shadow-2xl border-b border-indigo-900/40">
        
        {/* Full-width Seamless 3D Cosmos Canvas Background (No Box Clipping) */}
        <Hero3DScene />

        {/* Background Glowing Ambient Orbs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full pointer-events-none opacity-40">
          <div className="absolute top-10 left-1/6 w-96 h-96 bg-purple-600 rounded-full blur-[140px] animate-pulse" />
          <div className="absolute top-20 right-1/6 w-96 h-96 bg-blue-600 rounded-full blur-[140px]" />
          <div className="absolute bottom-10 left-1/3 w-80 h-80 bg-pink-600 rounded-full blur-[140px]" />
        </div>

        <div className="relative max-w-7xl mx-auto space-y-10 z-10">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left Column: Inspiring Copy & 3D Gamification Badges */}
            <div className="lg:col-span-7 text-center lg:text-left space-y-6">
              
              {/* Animated Mascot Badge Header */}
              <div className="inline-flex items-center gap-3 bg-white/10 hover:bg-white/15 text-purple-200 font-bold px-5 py-2 rounded-full border border-purple-400/30 text-xs backdrop-blur-md shadow-xl transition-all hover:scale-105">
                <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center relative">
                  <Bot className="w-3.5 h-3.5 text-white" />
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
                </div>
                <span>Nền Tảng Học Tập Tích Hợp AI Tutor 3D • Khối THPT (Lớp 10, 11 & 12)</span>
              </div>

              {/* Main Inspiring Title */}
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
                Biến Mọi Bài Học Thành{' '}
                <span className="bg-gradient-to-r from-amber-300 via-purple-300 to-cyan-300 bg-clip-text text-transparent drop-shadow-md">
                  Không Gian 3D
                </span>{' '}
                Chinh Phục Điểm 9+
              </h1>

              {/* Subtitle */}
              <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-medium">
                Học lý thuyết tương tác 4 môn <strong className="text-amber-300">Toán, Lý, Hóa, Tiếng Anh</strong>, thử thách bộ đề trắc nghiệm 30 câu (45 phút) & nhận giải đáp từng bước từ <strong className="text-cyan-300">AI Robot 24/7</strong>!
              </p>

              {/* Floating Gamified Badges Strip with 3D Float */}
              <div className="flex flex-wrap justify-center lg:justify-start items-center gap-3 pt-1">
                <div className="flex items-center gap-2 bg-slate-900/85 px-3.5 py-1.5 rounded-xl border border-amber-500/40 text-amber-300 text-xs font-bold shadow-lg backdrop-blur-md animate-float-slow">
                  <Flame className="w-4 h-4 fill-amber-400 text-amber-400 animate-bounce" />
                  <span>🔥 Chuỗi Học Tập 7 Ngày</span>
                </div>
                <div className="flex items-center gap-2 bg-slate-900/85 px-3.5 py-1.5 rounded-xl border border-purple-500/40 text-purple-300 text-xs font-bold shadow-lg backdrop-blur-md animate-float-reverse">
                  <Zap className="w-4 h-4 fill-purple-400 text-purple-400" />
                  <span>⚡ Tăng +500 XP Mỗi Bài Thi</span>
                </div>
                <div className="flex items-center gap-2 bg-slate-900/85 px-3.5 py-1.5 rounded-xl border border-cyan-500/40 text-cyan-300 text-xs font-bold shadow-lg backdrop-blur-md animate-float-slow">
                  <Bot className="w-4 h-4 text-cyan-400" />
                  <span>🤖 Trợ Lý AI Chữa Đề 24/7</span>
                </div>
                <div className="flex items-center gap-2 bg-slate-900/85 px-3.5 py-1.5 rounded-xl border border-emerald-500/40 text-emerald-300 text-xs font-bold shadow-lg backdrop-blur-md animate-float-reverse">
                  <Trophy className="w-4 h-4 text-emerald-400" />
                  <span>🏆 Đấu Trường Đề Thi 45 Phút</span>
                </div>
              </div>

              {/* Action CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  href="/register"
                  className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 font-black text-white text-sm rounded-2xl shadow-xl shadow-purple-600/40 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2.5 group relative overflow-hidden"
                >
                  <div className="absolute inset-0 w-1/2 h-full bg-white/20 skew-x-12 -translate-x-full group-hover:translate-x-[300%] transition-transform duration-1000 pointer-events-none" />
                  <Sparkles className="w-4 h-4 text-amber-300 group-hover:rotate-12 transition-transform" />
                  Bắt Đầu Học Ngay (Miễn Phí)
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  href="/tests"
                  className="w-full sm:w-auto px-8 py-4 bg-white/10 hover:bg-white/20 font-extrabold text-white text-sm rounded-2xl border border-white/20 backdrop-blur-md transition-all flex items-center justify-center gap-2 group hover:scale-105"
                >
                  <GraduationCap className="w-4 h-4 text-indigo-300 group-hover:scale-110 transition-transform" />
                  Thử Đề Thi 30 Câu (45 Phút)
                </Link>
              </div>

              {/* Quick Grade Filter Pills */}
              <div className="pt-4 flex flex-col items-center lg:items-start space-y-2.5">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Chọn Lớp Để Khám Phá Kiến Thức:
                </span>
                <div className="inline-flex bg-slate-900/90 p-1.5 rounded-2xl border border-indigo-800/50 shadow-inner gap-1">
                  {[
                    { id: 'all', label: 'Tất Cả Lớp (10 - 12)' },
                    { id: 10, label: 'Lớp 10' },
                    { id: 11, label: 'Lớp 11' },
                    { id: 12, label: 'Lớp 12' }
                  ].map((g) => (
                    <button
                      key={g.id}
                      onClick={() => setSelectedGrade(g.id as any)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                        selectedGrade === g.id
                          ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-600/30'
                          : 'text-slate-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Right Column: Seamless 3D Cosmos Core Showcase */}
            <div className="lg:col-span-5 min-h-[280px] sm:min-h-[380px] lg:min-h-[480px] relative pointer-events-none" />

          </div>

          {/* Statistics Grid with 3D Glass Look */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 max-w-5xl mx-auto text-left">
            <div className="p-5 bg-slate-900/70 rounded-2xl border border-purple-500/30 backdrop-blur-md hover:border-purple-500/60 transition-all hover:scale-105 duration-300 shadow-xl">
              <p className="text-3xl sm:text-4xl font-black text-purple-400">360+</p>
              <p className="text-xs text-slate-300 font-semibold mt-1">Câu hỏi trắc nghiệm chuẩn GDĐT</p>
            </div>
            <div className="p-5 bg-slate-900/70 rounded-2xl border border-indigo-500/30 backdrop-blur-md hover:border-indigo-500/60 transition-all hover:scale-105 duration-300 shadow-xl">
              <p className="text-3xl sm:text-4xl font-black text-indigo-400">100%</p>
              <p className="text-xs text-slate-300 font-semibold mt-1">Video & Lý thuyết bài học theo chương</p>
            </div>
            <div className="p-5 bg-slate-900/70 rounded-2xl border border-emerald-500/30 backdrop-blur-md hover:border-emerald-500/60 transition-all hover:scale-105 duration-300 shadow-xl">
              <p className="text-3xl sm:text-4xl font-black text-emerald-400">24/7</p>
              <p className="text-xs text-slate-300 font-semibold mt-1">AI Robot hướng dẫn giải bài 24/7</p>
            </div>
            <div className="p-5 bg-slate-900/70 rounded-2xl border border-amber-500/30 backdrop-blur-md hover:border-amber-500/60 transition-all hover:scale-105 duration-300 shadow-xl">
              <p className="text-3xl sm:text-4xl font-black text-amber-400">45 Phút</p>
              <p className="text-xs text-slate-300 font-semibold mt-1">Đề thi 30 câu chấm điểm tức thì</p>
            </div>
          </div>

        </div>
      </section>

      {/* 🎮 INTERACTIVE QUICK QUIZ CHALLENGE WIDGET */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-10 border border-indigo-800/50 shadow-2xl space-y-6">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-indigo-900/60 pb-6">
            <div>
              <div className="inline-flex items-center gap-2 bg-amber-500/20 text-amber-300 text-xs font-bold px-3 py-1 rounded-full border border-amber-500/30 mb-2">
                <Zap className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> THỬ THÁCH TRẮC NGHIỆM AI QUICK QUIZ (+50 XP)
              </div>
              <h2 className="text-xl sm:text-3xl font-black text-white tracking-tight">
                Thử Sức Ngay 1 Câu Trắc Nghiệm THPT
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                Chọn môn học bên dưới, chọn đáp án và xem AI Robot giải thích chi tiết trong 1 giây!
              </p>
            </div>

            {/* Subject Selector Tabs */}
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'math', name: 'Toán Học', icon: Calculator, color: 'hover:bg-blue-600/30' },
                { id: 'physics', name: 'Vật Lý', icon: Atom, color: 'hover:bg-cyan-600/30' },
                { id: 'chemistry', name: 'Hóa Học', icon: FlaskConical, color: 'hover:bg-emerald-600/30' },
                { id: 'english', name: 'Tiếng Anh', icon: Languages, color: 'hover:bg-rose-600/30' }
              ].map((sub) => {
                const Icon = sub.icon;
                const isActive = activeQuizSubject === sub.id;
                return (
                  <button
                    key={sub.id}
                    onClick={() => resetQuiz(sub.id as any)}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all border ${
                      isActive
                        ? 'bg-purple-600 text-white border-purple-400 shadow-md shadow-purple-600/20'
                        : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-700/80'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{sub.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quiz Question Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left: Question & Options */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-purple-300 bg-purple-950/80 px-3 py-1 rounded-full border border-purple-800">
                  {currentQuiz.subject}
                </span>
                <span className="text-[11px] font-extrabold text-amber-300 bg-amber-950/60 px-2.5 py-0.5 rounded-full border border-amber-700">
                  {currentQuiz.badge}
                </span>
              </div>

              <div className="bg-slate-800/90 p-5 rounded-2xl border border-slate-700 text-slate-100 font-bold text-sm sm:text-base leading-relaxed">
                <MathMarkdown content={currentQuiz.question} className="markdown-dark text-slate-100 font-bold text-sm sm:text-base" />
              </div>

              {/* Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQuiz.options.map((opt: string, idx: number) => {
                  const isSelected = selectedOption === idx;
                  const isCorrect = idx === currentQuiz.correct;

                  let optionStyle = 'bg-slate-800/60 border-slate-700 text-slate-200 hover:bg-slate-700/80 hover:border-purple-500/50';
                  if (selectedOption !== null) {
                    if (isCorrect) {
                      optionStyle = 'bg-emerald-950/80 border-emerald-500 text-emerald-200 ring-2 ring-emerald-500/30';
                    } else if (isSelected && !isCorrect) {
                      optionStyle = 'bg-red-950/80 border-red-500 text-red-200';
                    } else {
                      optionStyle = 'bg-slate-900/40 border-slate-800 text-slate-500 opacity-60';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectAnswer(idx)}
                      disabled={selectedOption !== null}
                      className={`p-4 rounded-xl border text-left text-xs font-bold transition-all flex items-center justify-between group ${optionStyle}`}
                    >
                      <div className="flex-1">
                        <MathMarkdown content={opt} className="markdown-dark text-xs font-bold" />
                      </div>
                      {selectedOption !== null && isCorrect && (
                        <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 ml-2" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOption === null && (
                <p className="text-xs text-slate-400 italic flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 text-purple-400" /> Bấm vào 1 đáp án để nhận thưởng +50 XP & xem AI phân tích!
                </p>
              )}
            </div>

            {/* Right: AI Explanation Box */}
            <div className="lg:col-span-5">
              {showExplanation ? (
                <div className="bg-slate-900/90 p-5 rounded-2xl border border-indigo-500/40 shadow-xl space-y-4 animate-in fade-in duration-300">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center font-black">
                        <Bot className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-extrabold text-white">AI Tutor Phân Tích</p>
                        <p className="text-[10px] text-emerald-400 font-bold">● Lời Giải Chi Tiết</p>
                      </div>
                    </div>

                    {selectedOption === currentQuiz.correct ? (
                      <span className="text-[10px] bg-emerald-950 text-emerald-300 font-extrabold px-2.5 py-1 rounded-full border border-emerald-700 flex items-center gap-1">
                        <Trophy className="w-3 h-3 text-emerald-400" /> +50 XP
                      </span>
                    ) : (
                      <span className="text-[10px] bg-amber-950 text-amber-300 font-extrabold px-2.5 py-1 rounded-full border border-amber-700">
                        💡 Thử Lại Lần Sau
                      </span>
                    )}
                  </div>

                  <div className="space-y-3 text-xs text-slate-200 leading-relaxed font-medium">
                    <p className="font-bold text-amber-300 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Lời giải từng bước:
                    </p>
                    <div className="bg-slate-800/80 p-3.5 rounded-xl border border-slate-700 font-medium">
                      <MathMarkdown content={currentQuiz.explanation} className="markdown-dark text-xs" />
                    </div>
                  </div>

                  <div className="pt-2 flex justify-between items-center border-t border-slate-800">
                    <span className="text-[11px] text-slate-400">Bạn muốn câu tiếp theo?</span>
                    <Link
                      href="/tests"
                      className="text-xs font-extrabold text-purple-300 hover:text-purple-100 flex items-center gap-1 bg-purple-950/80 px-3 py-1.5 rounded-xl border border-purple-800"
                    >
                      Làm Đề Thi 30 Câu <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-900/40 p-8 rounded-2xl border border-dashed border-slate-800 text-center space-y-3 flex flex-col items-center justify-center min-h-[220px]">
                  <div className="w-12 h-12 rounded-2xl bg-purple-950 text-purple-400 flex items-center justify-center border border-purple-800">
                    <Bot className="w-6 h-6 animate-pulse" />
                  </div>
                  <h4 className="text-xs font-bold text-slate-300">AI Tutor Đang Chờ Bạn Chọn Đáp Án</h4>
                  <p className="text-[11px] text-slate-500 max-w-xs">
                    Hãy bấm chọn 1 trong các đáp án ở bên trái để Robot AI hướng dẫn lời giải từng bước.
                  </p>
                </div>
              )}
            </div>

          </div>

        </div>
      </section>

      {/* 📚 4 SUBJECT CARDS GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <span className="text-xs font-black uppercase tracking-wider text-purple-700 bg-purple-100 px-3 py-1 rounded-full border border-purple-200">
            Chương Trình Học Tập Cốt Lõi
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
            4 Môn Học Cốt Lõi Khối THPT (Lớp 10 – 12)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 font-medium">
            Tất cả bài học đều có video giảng bài, công thức trọng tâm, trắc nghiệm phân cấp và AI Tutor giải đáp 24/7.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              name: 'Toán Học',
              code: 'math',
              icon: Calculator,
              desc: 'Đại số, Hình học không gian, Đạo hàm, Tích phân & Cực trị hàm số.',
              color: 'from-blue-600 via-indigo-600 to-purple-700',
              badgeBg: 'bg-blue-50 text-blue-700 border-blue-200',
              glowColor: 'rgba(59, 130, 246, 0.4)',
              xp: '+150 XP/bài thi',
              grades: [10, 11, 12],
              lessonsCount: '36 Bài Giảng',
              tag: '📈 Đồ Thị & Tích Phân'
            },
            {
              name: 'Vật Lý',
              code: 'physics',
              icon: Atom,
              desc: 'Cơ học, Động lực học, Dao động điều hòa, Sóng cơ & Điện từ học.',
              color: 'from-cyan-600 via-blue-600 to-indigo-700',
              badgeBg: 'bg-cyan-50 text-cyan-700 border-cyan-200',
              glowColor: 'rgba(6, 182, 212, 0.4)',
              xp: '+150 XP/bài thi',
              grades: [10, 11, 12],
              lessonsCount: '30 Bài Giảng',
              tag: '⚡ Dao Động & Sóng Cơ'
            },
            {
              name: 'Hóa Học',
              code: 'chemistry',
              icon: FlaskConical,
              desc: 'Cấu tạo nguyên tử, Phản ứng Oxi hóa - Khử, Hóa vô cơ & Hữu cơ.',
              color: 'from-emerald-600 via-teal-600 to-cyan-700',
              badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
              glowColor: 'rgba(16, 185, 129, 0.4)',
              xp: '+150 XP/bài thi',
              grades: [10, 11, 12],
              lessonsCount: '32 Bài Giảng',
              tag: '🧪 Phản Ứng & Bảng Tuần Hoàn'
            },
            {
              name: 'Tiếng Anh',
              code: 'english',
              icon: Languages,
              desc: '12 Thì ngữ pháp, Cấu trúc câu, Từ vựng chuyên sâu & Đề thi THPT QG.',
              color: 'from-rose-600 via-pink-600 to-purple-700',
              badgeBg: 'bg-rose-50 text-rose-700 border-rose-200',
              glowColor: 'rgba(236, 72, 153, 0.4)',
              xp: '+150 XP/bài thi',
              grades: [10, 11, 12],
              lessonsCount: '28 Bài Giảng',
              tag: '🗣️ Ngữ Pháp & Luyện Đề'
            }
          ]
            .filter((item) => selectedGrade === 'all' || item.grades.includes(Number(selectedGrade)))
            .map((item) => {
              const Icon = item.icon;
              return (
                <Card3D key={item.code} glowColor={item.glowColor} maxTilt={14} className="h-full">
                  <div className="bg-white/95 backdrop-blur-md rounded-3xl border border-slate-200/90 shadow-lg hover:shadow-2xl transition-all duration-300 flex flex-col justify-between overflow-hidden group relative h-full preserve-3d">
                    {/* Top Gradient Banner with 3D Pop Icon */}
                    <div className={`h-28 bg-gradient-to-r ${item.color} p-5 text-white relative flex justify-between items-start preserve-3d`}>
                      <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white font-black shadow-md group-hover:scale-110 transition-transform translate-z-30">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] font-black bg-black/30 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/20 text-white translate-z-20">
                        {item.xp}
                      </span>
                    </div>

                    {/* Card Content with Stereoscopic Z-Depth */}
                    <div className="p-6 space-y-4 flex-1 flex flex-col justify-between preserve-3d">
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <h3 className="font-black text-slate-900 text-xl group-hover:text-purple-700 transition-colors translate-z-10">
                            {item.name}
                          </h3>
                          <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${item.badgeBg} translate-z-10`}>
                            {item.lessonsCount}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {item.desc}
                        </p>
                        <div className="inline-flex items-center text-[10px] font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                          {item.tag}
                        </div>
                      </div>

                      {/* Available Grade Chips & CTA */}
                      <div className="space-y-3 pt-2 border-t border-slate-100">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            {item.grades.map((g) => (
                              <span key={g} className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">
                                Lớp {g}
                              </span>
                            ))}
                          </div>
                          <span className="text-[10px] font-bold text-emerald-600">● 4 Cấp Độ Đề</span>
                        </div>

                        <Link
                          href={`/subjects/${item.code}`}
                          className="w-full py-3 bg-gradient-to-r from-slate-900 to-indigo-950 hover:from-purple-600 hover:to-indigo-600 text-white font-black text-xs rounded-xl transition-all duration-300 flex items-center justify-center gap-2 group-hover:shadow-lg group-hover:shadow-purple-500/25 translate-z-20 relative overflow-hidden"
                        >
                          <div className="absolute inset-0 w-1/2 h-full bg-white/20 skew-x-12 -translate-x-full group-hover:translate-x-[300%] transition-transform duration-700 pointer-events-none" />
                          <span>Vào Học Ngay</span>
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </Card3D>
              );
            })}
        </div>
      </section>

      {/* 🤖 AI TUTOR MATRIX - CÔNG NGHỆ ĐỒNG HÀNH 24/7 */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <span className="text-xs font-black uppercase tracking-wider text-cyan-700 bg-cyan-50 px-3.5 py-1 rounded-full border border-cyan-200">
            Trí Tuệ Nhân Tạo Đột Phá
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Trợ Lý AI Tutor Thế Hệ Mới: Học Nhanh Hơn, Nhớ Sâu Hơn
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 font-medium">
            Huấn luyện chuyên sâu theo chuẩn kiến thức GD&ĐT, đồng hành giải đáp mọi lúc mọi nơi như gia sư 1 kèm 1.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card3D glowColor="rgba(6, 182, 212, 0.35)" maxTilt={12} className="h-full">
            <div className="bg-slate-950 text-white rounded-3xl p-7 space-y-5 h-full flex flex-col justify-between border border-cyan-500/30 preserve-3d shadow-xl relative overflow-hidden">
              <div className="absolute -top-10 -right-10 w-36 h-36 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />
              <div className="space-y-4 preserve-3d">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white font-black shadow-lg shadow-cyan-500/30 translate-z-30">
                  <Camera className="w-6 h-6" />
                </div>
                <h3 className="font-extrabold text-xl text-white translate-z-20">📸 Quét Ảnh Đề Thi Trong 2 Giây</h3>
                <p className="text-xs text-slate-300 leading-relaxed font-medium">
                  Chỉ cần chụp hoặc dán ảnh bài tập từ sách giáo khoa hay đề thi thử. AI Robot nhận diện chữ viết tay & công thức toán học, đưa ra lời giải chi tiết từng bước.
                </p>
              </div>
              <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs font-bold text-cyan-300">
                <span>Hỗ trợ cả 4 môn</span>
                <span className="text-[10px] bg-cyan-500/20 text-cyan-300 px-2.5 py-1 rounded-full border border-cyan-400/30">Giải Tức Thì</span>
              </div>
            </div>
          </Card3D>

          <Card3D glowColor="rgba(168, 85, 247, 0.35)" maxTilt={12} className="h-full">
            <div className="bg-slate-950 text-white rounded-3xl p-7 space-y-5 h-full flex flex-col justify-between border border-purple-500/30 preserve-3d shadow-xl relative overflow-hidden">
              <div className="absolute -top-10 -right-10 w-36 h-36 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />
              <div className="space-y-4 preserve-3d">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white font-black shadow-lg shadow-purple-500/30 translate-z-30">
                  <Cpu className="w-6 h-6" />
                </div>
                <h3 className="font-extrabold text-xl text-white translate-z-20">🎯 Tạo Bài Tập Tương Tự</h3>
                <p className="text-xs text-slate-300 leading-relaxed font-medium">
                  Gặp câu hỏi khó? Bấm một nút để AI sinh ngay 2 câu hỏi cùng dạng biến thể. Giúp rèn luyện phản xạ "Học 1 - Biết 10" vững vàng trước mọi kỳ thi.
                </p>
              </div>
              <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs font-bold text-purple-300">
                <span>Phản xạ tư duy 9+</span>
                <span className="text-[10px] bg-purple-500/20 text-purple-300 px-2.5 py-1 rounded-full border border-purple-400/30">Học 1 Biết 10</span>
              </div>
            </div>
          </Card3D>

          <Card3D glowColor="rgba(245, 158, 11, 0.35)" maxTilt={12} className="h-full">
            <div className="bg-slate-950 text-white rounded-3xl p-7 space-y-5 h-full flex flex-col justify-between border border-amber-500/30 preserve-3d shadow-xl relative overflow-hidden">
              <div className="absolute -top-10 -right-10 w-36 h-36 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
              <div className="space-y-4 preserve-3d">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-white font-black shadow-lg shadow-amber-500/30 translate-z-30">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="font-extrabold text-xl text-white translate-z-20">⚡ Bắt Bệnh & Chữa Lỗi Sai</h3>
                <p className="text-xs text-slate-300 leading-relaxed font-medium">
                  Không chỉ cho đáp án, AI phân tích lý do vì sao bạn chọn sai, nhắc lại định lý, công thức bị quên và cảnh báo các bẫy đề thi hay gặp.
                </p>
              </div>
              <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs font-bold text-amber-300">
                <span>Không sợ mất gốc</span>
                <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2.5 py-1 rounded-full border border-amber-400/30">Tiến Bộ Nhanh</span>
              </div>
            </div>
          </Card3D>
        </div>
      </section>

      {/* 🗺️ ROADMAP - HÀNH TRÌNH CHINH PHỤC ĐIỂM 9+ THPT QG */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 shadow-2xl border border-slate-800 space-y-10">
          
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <span className="text-xs font-black uppercase tracking-wider text-amber-300 bg-amber-950/80 px-3.5 py-1 rounded-full border border-amber-800">
              Lộ Trình Học Thông Minh
            </span>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
              4 Bước Chinh Phục Điểm 9+ Dễ Dàng
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Phương pháp ôn luyện chuẩn khoa học kết hợp Trợ lý AI Tutor giúp học sinh tiến bộ thần tốc chỉ sau 30 ngày.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'Nắm Vững Lý Thuyết',
                desc: 'Xem video bài giảng cô đọng, hệ thống công thức cốt lõi từng chương chuẩn GD&ĐT.',
                icon: BookOpen,
                color: 'from-blue-500 to-indigo-600',
                glow: 'rgba(59, 130, 246, 0.3)'
              },
              {
                step: '02',
                title: 'Luyện Bài Tập Trắc Nghiệm',
                desc: 'Thực hành ngân hàng 360+ câu hỏi phân cấp từ Nhận biết, Thông hiểu đến Vận dụng cao.',
                icon: Zap,
                color: 'from-purple-500 to-pink-600',
                glow: 'rgba(168, 85, 247, 0.3)'
              },
              {
                step: '03',
                title: 'Hỏi AI Tutor Khi Gặp Khó',
                desc: 'Nhận hướng dẫn giải thích lời giải từng bước 24/7 từ AI Robot mà không cần chờ giáo viên.',
                icon: Bot,
                color: 'from-cyan-500 to-blue-600',
                glow: 'rgba(6, 182, 212, 0.3)'
              },
              {
                step: '04',
                title: 'Thi Thử 30 Cụm 45 Phút',
                desc: 'Kiểm tra tính giờ như thi thật, nhận báo cáo phân tích lỗ hổng kiến thức chính xác.',
                icon: Clock,
                color: 'from-emerald-500 to-teal-600',
                glow: 'rgba(16, 185, 129, 0.3)'
              }
            ].map((st) => {
              const Icon = st.icon;
              return (
                <Card3D key={st.step} glowColor={st.glow} maxTilt={12} className="h-full">
                  <div className="bg-slate-800/90 backdrop-blur-md p-6 rounded-2xl border border-slate-700/80 hover:border-purple-500/50 transition-all space-y-4 relative group h-full preserve-3d">
                    <div className="flex items-center justify-between preserve-3d">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${st.color} text-white flex items-center justify-center font-black shadow-md translate-z-30 group-hover:scale-110 transition-transform`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-2xl font-black text-slate-600 group-hover:text-purple-400 transition-colors translate-z-20">
                        {st.step}
                      </span>
                    </div>
                    <h3 className="font-extrabold text-white text-lg translate-z-10">{st.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed font-medium">{st.desc}</p>
                  </div>
                </Card3D>
              );
            })}
          </div>

        </div>
      </section>

      {/* 🏆 STUDENT LEADERBOARD & TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-xs font-black uppercase tracking-wider text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
            Bảng Vàng Thành Tích
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Học Sinh Đạt Điểm Cao Nói Gì Về StudyAI?
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Hàng ngàn học sinh lớp 10, 11, 12 đã bứt phá điểm số nhờ lộ trình ôn luyện và trợ lý AI Tutor.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              name: 'Nguyễn Khánh Linh',
              grade: 'Lớp 12A1 • THPT Chuyên',
              score: '9.6 Môn Hóa',
              xp: '2,450 XP',
              streak: '🔥 21 Ngày Streak',
              comment: 'AI Tutor giải thích các câu Hóa hữu cơ cực kỳ sinh động và chi tiết! Nhờ làm đề thi 30 câu 45 phút đều đặn mà mình đã nâng từ 7.2 lên 9.6 trong kỳ thi thử.',
              avatar: 'K'
            },
            {
              name: 'Phạm Hoàng Nam',
              grade: 'Lớp 11B2 • THPT Nguyễn Trãi',
              score: '9.4 Môn Toán',
              xp: '1,980 XP',
              streak: '🔥 15 Ngày Streak',
              comment: 'Ấn tượng nhất là tính năng chữa bài của AI Robot. Hỏi câu nào là trả lời từng bước câu đó, hỗ trợ cả công thức đạo hàm và tích phân rất chuẩn xác!',
              avatar: 'N'
            },
            {
              name: 'Lê Bảo Ngọc',
              grade: 'Lớp 10A5 • THPT Chu Văn An',
              score: '9.8 Môn Tiếng Anh',
              xp: '1,820 XP',
              streak: '🔥 12 Ngày Streak',
              comment: 'Giao diện website quá đẹp và cuốn hút, có điểm XP với huy chương làm mình ngày nào cũng muốn vào học và làm trắc nghiệm thi thử!',
              avatar: 'N'
            }
          ].map((student, idx) => (
            <Card3D key={idx} glowColor="rgba(251, 191, 36, 0.25)" maxTilt={10} className="h-full">
              <div className="bg-white/95 backdrop-blur-md p-6 rounded-3xl border border-slate-200/90 shadow-md hover:shadow-xl transition-all space-y-4 flex flex-col justify-between h-full preserve-3d">
                <div className="space-y-3 preserve-3d">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 text-white font-extrabold flex items-center justify-center text-sm shadow-md translate-z-20">
                        {student.avatar}
                      </div>
                      <div className="translate-z-10">
                        <h4 className="font-extrabold text-slate-900 text-sm">{student.name}</h4>
                        <p className="text-[10px] text-slate-500 font-bold">{student.grade}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-black text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200 translate-z-20">
                      {student.score}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                      ))}
                    </div>
                    <span className="text-[10px] font-bold text-slate-400">| {student.streak}</span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed italic">
                    "{student.comment}"
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-purple-700 font-extrabold">
                  <span>Tích lũy: {student.xp}</span>
                  <span className="flex items-center gap-1 text-emerald-600">
                    <CheckCircle className="w-3.5 h-3.5" /> Đã Kiểm Chứng
                  </span>
                </div>
              </div>
            </Card3D>
          ))}
        </div>
      </section>

      {/* 🚀 MOTIVATIONAL FINAL CTA BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-8 sm:p-12 shadow-2xl border border-purple-700/50 text-center space-y-6 relative overflow-hidden">
          
          <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-30">
            <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-purple-500 rounded-full blur-[100px]" />
            <div className="absolute top-1/2 right-1/4 w-64 h-64 bg-blue-500 rounded-full blur-[100px]" />
          </div>

          <div className="relative max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 bg-amber-400/20 text-amber-300 text-xs font-extrabold px-3 py-1 rounded-full border border-amber-400/30">
              <Sparkles className="w-4 h-4 text-amber-300" /> SẴN SÀNG BỨT PHÁ ĐIỂM SỐ KỲ THI TỚI?
            </div>
            
            <h2 className="text-2xl sm:text-4xl font-black leading-tight">
              Tham Gia StudyAI Ngay Hôm Nay Để Nhận Trợ Lý AI Tutor Miễn Phí!
            </h2>
            
            <p className="text-xs sm:text-sm text-slate-300 font-medium max-w-xl mx-auto">
              Chỉ mất 30 giây đăng ký để truy cập 360+ bài tập trắc nghiệm, ngân hàng đề thi 45 phút và đồng hành cùng AI Tutor 24/7.
            </p>

            <div className="pt-4 flex flex-col sm:flex-row justify-center gap-4">
              <Link
                href="/register"
                className="px-8 py-4 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-sm rounded-2xl shadow-xl shadow-amber-500/20 hover:scale-105 transition-all flex items-center justify-center gap-2"
              >
                Đăng Ký Tài Khoản Học Sinh (Miễn Phí) <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/subjects"
                className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white font-extrabold text-sm rounded-2xl border border-white/20 backdrop-blur-md transition-all flex items-center justify-center gap-2"
              >
                Khám Phá Các Môn Học
              </Link>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
}
