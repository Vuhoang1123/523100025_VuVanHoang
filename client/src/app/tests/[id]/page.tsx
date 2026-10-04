'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Clock, AlertTriangle, Send, CheckCircle2, ShieldAlert, ChevronLeft, ChevronRight, Award } from 'lucide-react';
import MathMarkdown from '@/components/MathMarkdown';

export default function TestRunnerPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [test, setTest] = useState<any>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [timeLeft, setTimeLeft] = useState<number>(0); // in seconds
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    const fetchTest = async () => {
      try {
        const res = await api.get(`/tests/${id}`);
        const testData = res.data.test;
        setTest(testData);
        setTimeLeft((testData.durationMinutes || 45) * 60);
      } catch (err) {
        console.error('Failed to fetch test:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTest();
  }, [id]);

  // Live Timer Effect
  useEffect(() => {
    if (timeLeft <= 0 || !test) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [timeLeft, test]);

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex
    }));
  };

  const handleAutoSubmit = () => {
    handleSubmitTest();
  };

  const handleSubmitTest = async () => {
    if (submitting || !test) return;
    setSubmitting(true);
    if (timerRef.current) clearInterval(timerRef.current);

    const userAnswers = test.questions.map((q: any) => ({
      questionId: q._id,
      selectedOption: selectedAnswers[q._id] !== undefined ? selectedAnswers[q._id] : -1
    }));

    const timeSpentSeconds = (test.durationMinutes || 45) * 60 - timeLeft;

    try {
      const res = await api.post('/tests/submit', {
        testId: test._id,
        userAnswers,
        timeSpentSeconds
      });

      const { attemptId } = res.data;
      router.push(`/tests/result/${attemptId}`);
    } catch (err) {
      console.error('Submit failed:', err);
      alert('Đã có lỗi xảy ra khi nộp bài. Vui lòng thử lại.');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-8 h-8 border-4 border-indigo-700 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-bold text-slate-500">Đang chuẩn bị đề thi 30 câu trắc nghiệm...</p>
      </div>
    );
  }

  if (!test) {
    return <div className="max-w-4xl mx-auto p-12 text-center text-red-500 font-bold">Không tìm thấy bài kiểm tra</div>;
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const currentQuestion = test.questions[currentQuestionIndex];
  const answeredCount = Object.keys(selectedAnswers).length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Top Floating Sticky Header with Timer & Submit Button */}
      <div className="sticky top-20 z-30 bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/80 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-base sm:text-lg font-black text-slate-900 truncate max-w-[300px] sm:max-w-md flex items-center gap-2">
            <Award className="w-5 h-5 text-indigo-700 shrink-0" />
            {test.title}
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Tiến độ: <strong className="text-indigo-700 font-bold">{answeredCount}/{test.questions.length}</strong> câu đã chọn
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          {/* Timer Display */}
          <div className={`flex items-center gap-1.5 px-4 py-2 rounded-xl border text-sm font-black font-mono transition-colors shadow-inner ${
            timeLeft < 300 ? 'bg-red-50 text-red-600 border-red-300 animate-pulse' : 'bg-slate-100/80 text-slate-800 border-slate-300'
          }`}>
            <Clock className="w-4 h-4 text-indigo-600" />
            <span>{formatTime(timeLeft)}</span>
          </div>

          <button
            onClick={handleSubmitTest}
            disabled={submitting}
            className="px-6 py-2.5 bg-gradient-to-r from-indigo-700 to-purple-600 hover:from-indigo-800 hover:to-purple-700 text-white font-black text-xs rounded-xl shadow-md shadow-indigo-600/20 transition-all flex items-center gap-2"
          >
            <Send className="w-4 h-4" /> {submitting ? 'Đang chấm điểm...' : 'Nộp Bài Thi'}
          </button>
        </div>
      </div>

      {/* Main Question Box & Navigation Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Question Panel */}
        <div className="lg:col-span-3 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-md space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <span className="text-xs font-black uppercase px-3 py-1 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200">
              Câu {currentQuestionIndex + 1} / {test.questions.length}
            </span>
            <span className={`text-[11px] font-black uppercase px-2.5 py-0.5 rounded ${
              currentQuestion.difficulty === 'easy'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : currentQuestion.difficulty === 'hard'
                ? 'bg-red-50 text-red-700 border border-red-200'
                : 'bg-amber-50 text-amber-700 border border-amber-200'
            }`}>
              Độ khó: {currentQuestion.difficulty || 'medium'}
            </span>
          </div>

          {/* Question Content */}
          <div className="text-base font-extrabold text-slate-900 leading-relaxed">
            <MathMarkdown content={currentQuestion.content} />
          </div>

          {/* Options list */}
          <div className="space-y-3 pt-2">
            {currentQuestion.options.map((opt: string, optIdx: number) => {
              const isSelected = selectedAnswers[currentQuestion._id] === optIdx;
              return (
                <button
                  key={optIdx}
                  onClick={() => handleSelectOption(currentQuestion._id, optIdx)}
                  className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/80 text-indigo-950 font-extrabold shadow-sm'
                      : 'border-slate-200 hover:border-indigo-300 bg-white text-slate-700 font-medium hover:bg-slate-50'
                  }`}
                >
                  <div className="text-xs sm:text-sm flex-1">
                    <MathMarkdown content={opt} />
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    isSelected ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300'
                  }`}>
                    {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Question Controls */}
          <div className="flex items-center justify-between pt-6 border-t border-slate-100">
            <button
              onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentQuestionIndex === 0}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 font-extrabold text-xs rounded-xl flex items-center gap-1.5 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" /> Câu Trước
            </button>

            <button
              onClick={() => setCurrentQuestionIndex((prev) => Math.min(test.questions.length - 1, prev + 1))}
              disabled={currentQuestionIndex === test.questions.length - 1}
              className="px-5 py-2.5 bg-purple-700 hover:bg-purple-800 disabled:opacity-40 text-white font-extrabold text-xs rounded-xl flex items-center gap-1.5 transition-colors shadow-xs"
            >
              Câu Tiếp <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Question Palette Sidebar */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-md space-y-4 h-fit">
          <h3 className="font-extrabold text-slate-900 text-sm border-b border-slate-100 pb-2">
            Danh Sách {test.questions.length} Câu Hỏi
          </h3>
          <div className="grid grid-cols-4 gap-2">
            {test.questions.map((q: any, idx: number) => {
              const isAnswered = selectedAnswers[q._id] !== undefined;
              const isCurrent = idx === currentQuestionIndex;

              return (
                <button
                  key={q._id}
                  onClick={() => setCurrentQuestionIndex(idx)}
                  className={`w-full h-10 rounded-xl font-black text-xs flex items-center justify-center transition-all ${
                    isCurrent
                      ? 'ring-2 ring-indigo-600 ring-offset-2 bg-indigo-600 text-white shadow-md'
                      : isAnswered
                      ? 'bg-purple-100 text-purple-900 border border-purple-300 font-bold'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 space-y-1 font-medium">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-purple-100 border border-purple-300" /> Đã trả lời
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-slate-100" /> Chưa làm
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
