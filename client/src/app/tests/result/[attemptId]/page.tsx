'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import api from '@/lib/api';
import ProtectedRoute from '@/components/ProtectedRoute';
import { Award, Bot, CheckCircle2, XCircle, Sparkles, BookOpen, RotateCcw, ArrowRight, Check, X } from 'lucide-react';
import MathMarkdown from '@/components/MathMarkdown';

export default function TestResultPage() {
  return (
    <ProtectedRoute>
      <TestResultContent />
    </ProtectedRoute>
  );
}

function TestResultContent() {
  const params = useParams();
  const attemptId = params.attemptId as string;

  const [attempt, setAttempt] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const res = await api.get(`/tests/result/${attemptId}`);
        setAttempt(res.data.attempt);
      } catch (err: any) {
        console.error('Failed to fetch attempt result:', err);
        setErrorMsg(err.response?.data?.error || 'Không tìm thấy kết quả làm bài');
      } finally {
        setLoading(false);
      }
    };
    if (attemptId) fetchResult();
  }, [attemptId]);

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-8 h-8 border-4 border-indigo-700 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-bold text-slate-500">Đang tổng hợp điểm số và phân tích từ AI Tutor...</p>
      </div>
    );
  }

  if (errorMsg || !attempt) {
    return (
      <div className="max-w-4xl mx-auto p-12 text-center space-y-4">
        <p className="text-red-600 font-bold">{errorMsg || 'Không tìm thấy kết quả làm bài'}</p>
        <Link href="/tests" className="text-xs font-bold text-indigo-700 hover:underline inline-flex items-center gap-1">
          ← Quay lại danh sách đề thi
        </Link>
      </div>
    );
  }

  const { score, correctCount, totalQuestions, aiFeedback, testId, answers } = attempt;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Result Card */}
      <div className="bg-white p-8 sm:p-10 rounded-3xl border border-slate-200/80 shadow-xl text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-400 via-orange-500 to-amber-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-amber-500/20">
          <Award className="w-8 h-8" />
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-black uppercase tracking-wider bg-indigo-50 text-indigo-800 px-3 py-1 rounded-full border border-indigo-200">
            {testId?.subjectId?.name || 'Môn học'} • Lớp {testId?.grade || 10}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-2">
            {testId?.title || 'Kết Quả Bài Kiểm Tra'}
          </h1>
        </div>

        <div className="py-4 bg-slate-50/80 rounded-2xl border border-slate-200/60 max-w-sm mx-auto shadow-inner">
          <p className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-700 to-purple-700">
            {score}<span className="text-2xl text-slate-400 font-bold">/100</span>
          </p>
          <p className="text-xs font-black text-slate-700 mt-2">
            Đúng <strong className="text-emerald-600 text-sm font-extrabold">{correctCount}</strong> / {totalQuestions} câu hỏi trắc nghiệm
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href={`/tests/${testId?._id}`}
            className="w-full sm:w-auto px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-xs rounded-xl border border-slate-300 transition-colors flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" /> Làm Lại Đề Thi Này
          </Link>
          <Link
            href="/tests"
            className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-indigo-700 to-purple-600 hover:from-indigo-800 hover:to-purple-700 text-white font-extrabold text-xs rounded-xl shadow-md shadow-indigo-600/20 transition-all flex items-center justify-center gap-2"
          >
            Chọn Đề Thi Khác <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* AI Analysis & Recommendations Box */}
      {aiFeedback && (
        <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 rounded-3xl border border-indigo-900/50 shadow-2xl space-y-5">
          <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
            <div className="w-9 h-9 rounded-xl bg-purple-600 text-white flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-base text-slate-100">
                Phân Tích Lỗ Hổng Kiến Thức Từ AI Tutor
              </h3>
              <p className="text-[11px] text-purple-300 font-medium">Tự động đề xuất lộ trình ôn tập dựa trên kết quả bài làm</p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium bg-slate-800/80 p-4 rounded-2xl border border-slate-700">
            {aiFeedback.summary}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium">
            {aiFeedback.strengths && aiFeedback.strengths.length > 0 && (
              <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700 space-y-2">
                <h4 className="font-black text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-400" /> Điểm Mạnh Đạt Được
                </h4>
                <ul className="space-y-1.5 text-slate-300">
                  {aiFeedback.strengths.map((str: string, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{str}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {aiFeedback.weaknesses && aiFeedback.weaknesses.length > 0 && (
              <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700 space-y-2">
                <h4 className="font-black text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <XCircle className="w-4 h-4 text-amber-400" /> Kiến Thức Cần Cải Thiện
                </h4>
                <ul className="space-y-1.5 text-slate-300">
                  {aiFeedback.weaknesses.map((weak: string, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <XCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <span>{weak}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {aiFeedback.recommendation && (
            <div className="bg-purple-950/80 border border-purple-800 p-4 rounded-2xl text-xs text-purple-200 font-medium">
              💡 <strong>Lời khuyên từ AI Tutor:</strong> {aiFeedback.recommendation}
            </div>
          )}
        </div>
      )}

      {/* Answers Detail */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-md space-y-6">
        <h3 className="font-black text-slate-900 text-lg flex items-center gap-2 border-b border-slate-100 pb-3">
          <BookOpen className="w-5 h-5 text-indigo-700" />
          Chi Tiết Lời Giải & Đáp Án 30 Câu
        </h3>

        <div className="space-y-5">
          {answers && answers.map((ans: any, idx: number) => {
            const q = ans.questionId;
            if (!q) return null;

            return (
              <div
                key={idx}
                className={`p-5 rounded-2xl border-2 transition-all space-y-3 text-xs ${
                  ans.isCorrect ? 'bg-emerald-50/50 border-emerald-300' : 'bg-red-50/50 border-red-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-black text-slate-800 bg-white px-3 py-1 rounded-full border border-slate-200">
                    Câu {idx + 1}
                  </span>
                  <span className={`font-black px-3 py-1 rounded-full flex items-center gap-1 ${
                    ans.isCorrect ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
                  }`}>
                    {ans.isCorrect ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                    {ans.isCorrect ? 'Chính xác' : 'Chưa đúng'}
                  </span>
                </div>

                <div className="font-extrabold text-slate-900 text-sm">
                  <MathMarkdown content={q.content} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {q.options && q.options.map((opt: string, oIdx: number) => {
                    const isSelected = ans.selectedOption === oIdx;
                    const isCorrect = q.correctOption === oIdx;

                    let optionStyle = 'bg-white text-slate-700 border-slate-200';
                    if (isCorrect) optionStyle = 'bg-emerald-600 text-white font-bold border-emerald-600';
                    else if (isSelected && !isCorrect) optionStyle = 'bg-red-600 text-white font-bold border-red-600';

                    return (
                      <div key={oIdx} className={`p-3 rounded-xl border transition-all ${optionStyle} flex items-center justify-between`}>
                        <div className="flex-1">
                          <MathMarkdown content={opt} />
                        </div>
                        {isCorrect && <Check className="w-4 h-4 ml-2 shrink-0" />}
                      </div>
                    );
                  })}
                </div>

                {q.explanation && (
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 text-slate-700 mt-2 space-y-1">
                    <p className="font-bold text-slate-900">📖 Lời giải chi tiết:</p>
                    <MathMarkdown content={q.explanation} className="font-medium leading-relaxed" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
