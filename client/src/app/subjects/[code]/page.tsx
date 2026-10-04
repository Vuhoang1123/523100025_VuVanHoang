'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import api from '@/lib/api';
import { BookOpen, ChevronRight, FileText, ArrowLeft, Video, Star, Layers, Sparkles } from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';

export default function SubjectDetailPage() {
  return (
    <ProtectedRoute>
      <Suspense fallback={<div className="max-w-4xl mx-auto p-12 text-center text-slate-500 font-bold">Đang tải dữ liệu...</div>}>
        <SubjectDetailContent />
      </Suspense>
    </ProtectedRoute>
  );
}

function SubjectDetailContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const code = params.code as string;
  const grade = searchParams.get('grade') || '10';

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await api.get(`/subjects/code/${code}?grade=${grade}`);
        setData(res.data);
      } catch (err) {
        console.error('Failed to fetch subject detail:', err);
      } finally {
        setLoading(false);
      }
    };
    if (code) fetchDetail();
  }, [code, grade]);

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-8 h-8 border-4 border-purple-700 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-bold text-slate-500">Đang tải nội dung chương trình học...</p>
      </div>
    );
  }

  if (!data || !data.subject) {
    return (
      <div className="max-w-4xl mx-auto p-12 text-center space-y-4">
        <p className="text-red-600 font-bold">Không tìm thấy thông tin môn học</p>
        <Link href="/subjects" className="text-xs font-bold text-purple-700 hover:underline inline-flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" /> Quay lại danh mục môn học
        </Link>
      </div>
    );
  }

  const { subject, chapters } = data;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back Link */}
      <Link href="/subjects" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-purple-700 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Quay lại danh mục môn học
      </Link>

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-10 rounded-3xl shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border border-indigo-900/50 relative overflow-hidden">
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-1.5 bg-purple-900/80 text-purple-300 text-[11px] font-extrabold px-3 py-1 rounded-full border border-purple-500/30">
            <Sparkles className="w-3.5 h-3.5 text-purple-400" /> Môn Học Lớp {subject.grade}
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">{subject.name}</h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed font-medium">{subject.description}</p>
        </div>

        <div className="bg-white/10 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/10 text-center shrink-0 relative z-10">
          <p className="text-[11px] text-purple-300 font-extrabold uppercase">Tổng số chương</p>
          <p className="text-3xl font-black text-white mt-0.5">{chapters?.length || 0}</p>
        </div>
      </div>

      {/* Chapters & Lessons List */}
      <div className="space-y-6">
        <h2 className="text-xl font-black text-slate-900 flex items-center gap-2 tracking-tight">
          <BookOpen className="w-6 h-6 text-purple-700" />
          Nội Dung Chương Trình Học
        </h2>

        {chapters && chapters.length > 0 ? (
          chapters.map((chap: any, idx: number) => (
            <div key={chap._id} className="bg-white rounded-3xl border border-slate-200/80 shadow-md p-6 space-y-4 transition-all duration-300 hover:border-purple-200">
              <div className="border-b border-slate-100 pb-3 flex items-start justify-between gap-4">
                <div>
                  <span className="text-[11px] font-extrabold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-100">
                    Chương {idx + 1}
                  </span>
                  <h3 className="font-extrabold text-slate-900 text-base sm:text-lg mt-1">{chap.title}</h3>
                  {chap.description && <p className="text-xs text-slate-500 mt-0.5">{chap.description}</p>}
                </div>
                <span className="text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-full">
                  {chap.lessons?.length || 0} bài học
                </span>
              </div>

              <div className="space-y-2.5 pt-1">
                {chap.lessons && chap.lessons.length > 0 ? (
                  chap.lessons.map((lesson: any) => (
                    <Link
                      key={lesson._id}
                      href={`/lessons/${lesson._id}`}
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl bg-slate-50/80 hover:bg-purple-50/60 border border-slate-200/80 hover:border-purple-300 transition-all duration-200 group gap-3"
                    >
                      <div className="flex items-start sm:items-center gap-3.5">
                        <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-800 font-extrabold text-xs flex items-center justify-center group-hover:bg-purple-700 group-hover:text-white transition-colors shrink-0 mt-0.5 sm:mt-0 shadow-xs">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs sm:text-sm font-extrabold text-slate-900 group-hover:text-purple-900 transition-colors">
                            {lesson.title}
                          </p>
                          <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{lesson.summary}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-0 border-slate-200/60 text-xs">
                        {lesson.averageRating > 0 && (
                          <span className="text-[11px] font-bold text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200 flex items-center gap-1">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                            {lesson.averageRating.toFixed(1)}
                          </span>
                        )}
                        <span className="text-xs font-extrabold text-purple-700 group-hover:text-purple-900 flex items-center gap-1 bg-purple-100/60 px-3 py-1.5 rounded-xl group-hover:bg-purple-700 group-hover:text-white transition-all">
                          Vào Học Bài <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </span>
                      </div>
                    </Link>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 italic py-2">Đang cập nhật bài học...</p>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white p-8 rounded-3xl border border-slate-200 text-center text-xs font-bold text-slate-500 shadow-sm">
            Chưa có chương bài học nào cho môn học này.
          </div>
        )}
      </div>
    </div>
  );
}
