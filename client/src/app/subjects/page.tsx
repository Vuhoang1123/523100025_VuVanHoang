'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { BookOpen, Calculator, Atom, FlaskConical, Languages, ArrowRight, Sparkles, Layers } from 'lucide-react';

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [grade, setGrade] = useState<number>(10);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSubjects = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/subjects?grade=${grade}`);
        setSubjects(res.data.subjects || []);
      } catch (err) {
        console.error('Failed to fetch subjects:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSubjects();
  }, [grade]);

  const subjectConfig: Record<string, { icon: any; color: string; bgBadge: string }> = {
    math: { icon: Calculator, color: 'from-blue-600 to-indigo-700', bgBadge: 'bg-blue-50 text-blue-800 border-blue-200' },
    physics: { icon: Atom, color: 'from-cyan-600 to-blue-700', bgBadge: 'bg-cyan-50 text-cyan-800 border-cyan-200' },
    chemistry: { icon: FlaskConical, color: 'from-emerald-600 to-teal-700', bgBadge: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
    english: { icon: Languages, color: 'from-rose-600 to-pink-700', bgBadge: 'bg-rose-50 text-rose-800 border-rose-200' }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b border-slate-200/80 pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 bg-purple-50 text-purple-700 text-xs font-extrabold px-3 py-1 rounded-full border border-purple-200 mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Chương Trình Chuẩn Bộ GD&ĐT
          </div>
          <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3 tracking-tight">
            <BookOpen className="w-8 h-8 text-purple-700" />
            Danh Mục Môn Học Khối THPT
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
            Chọn khối lớp để khám phá đầy đủ giáo trình bài học lý thuyết, video giảng bài & đề trắc nghiệm 30 câu.
          </p>
        </div>

        {/* Grade Selector Tabs */}
        <div className="flex items-center gap-1.5 bg-slate-200/80 p-1.5 rounded-2xl border border-slate-300/60 shadow-inner">
          {[10, 11, 12].map((g) => (
            <button
              key={g}
              onClick={() => setGrade(g)}
              className={`px-5 py-2.5 rounded-xl text-xs font-black transition-all ${
                grade === g
                  ? 'bg-gradient-to-r from-purple-700 to-indigo-600 text-white shadow-md shadow-purple-600/20'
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
          <div className="w-8 h-8 border-4 border-purple-700 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-bold text-slate-500">Đang tải danh sách môn học Lớp {grade}...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {subjects.map((sub) => {
            const conf = subjectConfig[sub.code] || { icon: BookOpen, color: 'from-purple-600 to-indigo-700', bgBadge: 'bg-purple-50 text-purple-800 border-purple-200' };
            const Icon = conf.icon;

            return (
              <div
                key={sub._id}
                className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between space-y-5 group"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${conf.color} text-white flex items-center justify-center font-black shadow-md shadow-purple-500/10 group-hover:scale-110 transition-transform`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border ${conf.bgBadge}`}>
                      Lớp {sub.grade}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl font-black text-slate-900 group-hover:text-purple-700 transition-colors">
                      {sub.name}
                    </h3>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed font-medium">
                      {sub.description}
                    </p>
                  </div>
                </div>

                <div className="pt-5 border-t border-slate-100">
                  <Link
                    href={`/subjects/${sub.code}?grade=${grade}`}
                    className="w-full py-3 bg-purple-50 hover:bg-purple-700 text-purple-800 hover:text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-xs"
                  >
                    <span>Xem Chương & Bài Học</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
