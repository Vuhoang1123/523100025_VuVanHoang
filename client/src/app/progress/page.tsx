'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { BarChart2, BookOpen, Award, Sparkles, AlertCircle, ArrowRight, Calendar, CheckCircle2 } from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';

export default function ProgressPage() {
  return (
    <ProtectedRoute>
      <ProgressContent />
    </ProtectedRoute>
  );
}

function ProgressContent() {
  const { user } = useAuth();
  const [selectedGrade, setSelectedGrade] = useState<number>(user?.grade || 10);
  const [progressData, setProgressData] = useState<any>(null);
  const [roadmap, setRoadmap] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.grade) {
      setSelectedGrade(user.grade);
    }
  }, [user]);

  useEffect(() => {
    const fetchProgressAndRoadmap = async () => {
      try {
        setLoading(true);
        const [progressRes, roadmapRes] = await Promise.all([
          api.get(`/progress?grade=${selectedGrade}`),
          api.get('/ai/roadmap').catch(() => null)
        ]);
        setProgressData(progressRes.data);
        if (roadmapRes?.data?.roadmap) {
          setRoadmap(roadmapRes.data.roadmap);
        }
      } catch (err) {
        console.error('Failed to fetch progress:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProgressAndRoadmap();
  }, [selectedGrade]);

  if (loading) {
    return <div className="max-w-5xl mx-auto p-12 text-center text-slate-500 font-bold">Đang tải phân tích tiến độ & lộ trình AI...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-2.5">
            <BarChart2 className="w-8 h-8 text-emerald-600" />
            Theo Dõi Tiến Độ Học Tập
          </h1>
          <p className="text-sm text-slate-500 mt-1">Tổng hợp tỷ lệ hoàn thành bài học, phân tích chủ đề còn yếu & Lộ trình AI</p>
        </div>

        {/* Grade Selector Tabs */}
        <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
          <span className="text-xs font-bold text-slate-600 pl-2 pr-1">Khối Lớp:</span>
          {[10, 11, 12].map((g) => (
            <button
              key={g}
              onClick={() => setSelectedGrade(g)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all ${
                selectedGrade === g
                  ? 'bg-purple-700 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
              }`}
            >
              Lớp {g}
            </button>
          ))}
        </div>
      </div>

      {/* AI Personalised Roadmap Card */}
      {roadmap && (
        <div className="bg-gradient-to-br from-indigo-900 via-blue-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl -z-0 pointer-events-none" />
          <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-amber-500/20 border border-amber-400/30 rounded-2xl">
                <Sparkles className="w-6 h-6 text-amber-400" />
              </div>
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-amber-300">
                  Phân Tích Độc Quyền AI Tutor
                </span>
                <h2 className="text-xl font-black text-white">Lộ Trình Học Tập Cá Nhân Hóa</h2>
              </div>
            </div>

            <p className="text-sm text-blue-100 font-medium leading-relaxed bg-white/5 p-4 rounded-2xl border border-white/10">
              {roadmap.overview}
            </p>

            {/* Steps */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {roadmap.steps?.map((s: any) => (
                <div key={s.step} className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="w-7 h-7 rounded-xl bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center">
                      {s.step}
                    </span>
                    <span className="text-[10px] font-bold text-blue-200 uppercase">Bước {s.step}</span>
                  </div>
                  <h3 className="text-sm font-bold text-white">{s.title}</h3>
                  <p className="text-xs text-blue-100/80 leading-normal">{s.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Weak Topics Analysis Banner */}
      {roadmap?.weakTopics?.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-3xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-amber-900">Nhận Diện Nội Dung Cần Ôn Luyện Lại</h3>
              <p className="text-xs text-amber-700 mt-1">
                Các môn / chủ đề có điểm trung bình cần nâng cao: {' '}
                <strong className="font-extrabold">{roadmap.weakTopics.join(', ')}</strong>
              </p>
            </div>
          </div>
          <Link
            href="/subjects"
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl transition-colors shrink-0 flex items-center gap-1.5"
          >
            Ôn Luyện Ngay <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* Progress Cards per Subject */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {progressData?.progressBySubject?.map((item: any) => (
          <Link
            key={item.subject._id}
            href={`/subjects/${item.subject.code}?grade=${item.subject.grade}`}
            className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-purple-300 transition-all duration-300 space-y-4 block group"
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-extrabold uppercase bg-purple-100 text-purple-900 px-2.5 py-0.5 rounded-full border border-purple-200">
                  Lớp {item.subject.grade}
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-1 group-hover:text-purple-700 transition-colors">{item.subject.name}</h3>
              </div>
              <span className="text-2xl font-black text-purple-700">{item.percentage}%</span>
            </div>

            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200/60 p-0.5 shadow-inner">
              <div
                className="h-full bg-gradient-to-r from-purple-600 to-indigo-600 rounded-full transition-all duration-500 shadow-xs"
                style={{ width: `${item.percentage}%` }}
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <p className="text-xs text-slate-500 font-semibold">
                Đã hoàn thành <strong className="text-slate-900">{item.completedLessons}</strong> trên tổng số {item.totalLessons} bài học.
              </p>
              <span className="text-xs font-black text-purple-700 group-hover:text-purple-900 flex items-center gap-1">
                Vào Học Bài <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Test Attempts History */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Award className="w-5 h-5 text-indigo-600" />
          Lịch Sử Bài Kiểm Tra Gần Đây
        </h2>

        {progressData?.recentAttempts?.length > 0 ? (
          <div className="space-y-3">
            {progressData.recentAttempts.map((attempt: any) => (
              <div key={attempt._id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200/80 gap-3">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{attempt.testId?.title || 'Đề kiểm tra'}</h4>
                  <p className="text-xs text-slate-500 flex items-center gap-2 mt-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    {new Date(attempt.submittedAt).toLocaleDateString('vi-VN')}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-lg font-extrabold text-blue-600">{attempt.score}/100</p>
                    <p className="text-[11px] text-slate-500">Đúng {attempt.correctCount}/{attempt.totalQuestions} câu</p>
                  </div>
                  <Link
                    href={`/tests/result/${attempt._id}`}
                    className="px-3.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs rounded-xl border border-blue-200 transition-colors"
                  >
                    Xem Chi Tiết
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 italic">Chưa có lịch sử bài làm kiểm tra nào.</p>
        )}
      </div>
    </div>
  );
}
