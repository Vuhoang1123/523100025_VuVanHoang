'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { GraduationCap, Clock, HelpCircle, ArrowRight, CheckCircle2, Sparkles, Award } from 'lucide-react';

export default function TestsPage() {
  const [tests, setTests] = useState<any[]>([]);
  const [grade, setGrade] = useState<number>(10);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTests = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/tests?grade=${grade}`);
        setTests(res.data.tests || []);
      } catch (err) {
        console.error('Failed to fetch tests:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTests();
  }, [grade]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b border-slate-200/80 pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-700 text-xs font-extrabold px-3 py-1 rounded-full border border-indigo-200 mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Bộ Đề Thi Chuẩn Cấu Trúc THPT QG
          </div>
          <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3 tracking-tight">
            <GraduationCap className="w-8 h-8 text-indigo-700" />
            Ngân Hàng Đề Thi 30 Câu Hỏi (45 Phút)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
            Luyện đề trắc nghiệm tính giờ tự động, hệ thống chấm điểm và phân tích kết quả lỗ hổng kiến thức từ AI.
          </p>
        </div>

        {/* Grade Filter Tabs */}
        <div className="flex items-center gap-1.5 bg-slate-200/80 p-1.5 rounded-2xl border border-slate-300/60 shadow-inner">
          {[10, 11, 12].map((g) => (
            <button
              key={g}
              onClick={() => setGrade(g)}
              className={`px-5 py-2.5 rounded-xl text-xs font-black transition-all ${
                grade === g
                  ? 'bg-gradient-to-r from-indigo-700 to-purple-600 text-white shadow-md shadow-indigo-600/20'
                  : 'text-slate-700 hover:bg-slate-300/60'
              }`}
            >
              Lớp {g}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center space-y-3">
          <div className="w-8 h-8 border-4 border-indigo-700 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-bold text-slate-500">Đang tải danh sách đề thi Lớp {grade}...</p>
        </div>
      ) : tests.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tests.map((test) => (
            <div
              key={test._id}
              className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase px-3 py-1 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200">
                    {test.subjectId?.name || 'Môn học'} • Lớp {test.grade}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs text-slate-600 font-extrabold bg-slate-100 px-2.5 py-1 rounded-full">
                    <Clock className="w-3.5 h-3.5 text-indigo-600" /> {test.durationMinutes || 45} phút
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-black text-slate-900 leading-snug group-hover:text-indigo-700 transition-colors">
                    {test.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-2 flex items-center gap-1.5 font-medium">
                    <HelpCircle className="w-4 h-4 text-purple-600" /> {test.totalQuestions || 30} câu hỏi trắc nghiệm (Phân bổ Dễ / Trung bình / Khó)
                  </p>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100">
                <Link
                  href={`/tests/${test._id}`}
                  className="w-full py-3 bg-gradient-to-r from-indigo-700 to-purple-600 hover:from-indigo-800 hover:to-purple-700 text-white font-black text-xs rounded-xl flex items-center justify-center gap-2 shadow-md shadow-indigo-600/20 transition-all"
                >
                  <Award className="w-4 h-4 text-amber-300" /> Bắt Đầu Làm Bài Thi <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 shadow-sm space-y-2">
          <GraduationCap className="w-12 h-12 text-slate-300 mx-auto" />
          <p className="text-sm font-black text-slate-800">Chưa có đề thi cho Lớp {grade}</p>
          <p className="text-xs text-slate-500">Giảng viên và Admin đang tiếp tục cập nhật thêm các đề thi mới.</p>
        </div>
      )}
    </div>
  );
}
