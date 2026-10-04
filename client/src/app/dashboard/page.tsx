'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { BookOpen, GraduationCap, Sparkles, BarChart2, ArrowRight, Calculator, Atom, FlaskConical, Languages, CheckCircle2, Flame, Bookmark, Clock, Award } from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}

function DashboardContent() {
  const { user } = useAuth();
  const [progressData, setProgressData] = useState<any>(null);
  const [userStats, setUserStats] = useState<any>(null);
  const [bookmarks, setBookmarks] = useState<any[]>([]);
  const [selectedGrade, setSelectedGrade] = useState<number>(user?.grade || 10);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.grade) {
      setSelectedGrade(user.grade);
    }
  }, [user]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [progRes, statsRes, bookRes] = await Promise.all([
          api.get('/progress'),
          api.get('/users/stats'),
          api.get('/users/bookmarks')
        ]);
        setProgressData(progRes.data);
        setUserStats(statsRes.data.stats);
        setBookmarks(bookRes.data.bookmarks || []);
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const subjectConfig: Record<string, { icon: any; color: string; bgBadge: string }> = {
    math: { icon: Calculator, color: 'from-blue-600 to-indigo-700', bgBadge: 'bg-blue-50 text-blue-800 border-blue-200' },
    physics: { icon: Atom, color: 'from-cyan-600 to-blue-700', bgBadge: 'bg-cyan-50 text-cyan-800 border-cyan-200' },
    chemistry: { icon: FlaskConical, color: 'from-emerald-600 to-teal-700', bgBadge: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
    english: { icon: Languages, color: 'from-rose-600 to-pink-700', bgBadge: 'bg-rose-50 text-rose-800 border-rose-200' }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-10 rounded-3xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-indigo-900/50 relative overflow-hidden">
        <div className="space-y-2 relative z-10">
          <span className="inline-flex items-center gap-1.5 bg-purple-900/80 text-purple-300 text-xs font-extrabold px-3.5 py-1 rounded-full border border-purple-500/30 shadow-xs">
            <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
            Hệ thống học tập cá nhân hóa StudyAI
          </span>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            Xin chào, <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-300 bg-clip-text text-transparent">{user?.name || 'Học sinh'}</span>!
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl font-medium leading-relaxed">
            Theo dõi tiến độ học tập Khối {selectedGrade}, làm đề kiểm tra trắc nghiệm 30 câu và trao đổi trực tiếp với Trợ lý AI Tutor.
          </p>
        </div>

        {/* Streak & Grade Selector */}
        <div className="flex flex-wrap items-center gap-3 relative z-10">
          <div className="flex items-center gap-2.5 bg-gradient-to-r from-amber-950 to-orange-950 text-amber-300 px-4 py-2.5 rounded-2xl border border-amber-700/60 shadow-md">
            <Flame className="w-6 h-6 text-amber-400 fill-amber-400 animate-pulse" />
            <div>
              <p className="text-[10px] uppercase font-black tracking-wider text-amber-400">Chuỗi Học Tập</p>
              <p className="text-sm font-black">{userStats?.streakDays || user?.streakDays || 1} Ngày Liên Tiếp</p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-white/10 backdrop-blur-md p-1.5 rounded-2xl border border-white/10">
            {[10, 11, 12].map((g) => (
              <button
                key={g}
                onClick={() => setSelectedGrade(g)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all ${
                  selectedGrade === g
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                Lớp {g}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4 Subjects Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2 tracking-tight">
            <BookOpen className="w-6 h-6 text-purple-700" />
            Môn Học Lớp {selectedGrade}
          </h2>
          <Link href="/subjects" className="text-xs font-extrabold text-purple-700 hover:underline">
            Xem tất cả chương trình →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { code: 'math', name: 'Toán Học', desc: 'Đại số, Hàm số, Đạo hàm & Hình học không gian' },
            { code: 'physics', name: 'Vật Lý', desc: 'Cơ học, Động lực học, Sóng cơ & Điện từ trường' },
            { code: 'chemistry', name: 'Hóa Học', desc: 'Cấu tạo nguyên tử, Phản ứng hóa học & Hóa hữu cơ' },
            { code: 'english', name: 'Tiếng Anh', desc: 'Ngữ pháp nâng cao, Từ vựng chuyên đề & Đọc hiểu' }
          ].map((sub) => {
            const conf = subjectConfig[sub.code] || { icon: BookOpen, color: 'from-purple-600 to-indigo-700', bgBadge: 'bg-purple-50 text-purple-800 border-purple-200' };
            const Icon = conf.icon;

            return (
              <div
                key={sub.code}
                className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between space-y-4 group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className={`w-11 h-11 rounded-2xl bg-gradient-to-tr ${conf.color} text-white flex items-center justify-center font-black shadow-md shadow-purple-500/10 group-hover:scale-110 transition-transform`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border ${conf.bgBadge}`}>
                      Lớp {selectedGrade}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-black text-slate-900 text-base group-hover:text-purple-700 transition-colors">{sub.name}</h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2 font-medium">{sub.desc}</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100">
                  <Link
                    href={`/subjects/${sub.code}?grade=${selectedGrade}`}
                    className="text-xs font-extrabold text-purple-700 group-hover:text-purple-900 flex items-center justify-between"
                  >
                    <span>Vào Bài Học</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Progress & Bookmarks Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Progress Tracker */}
        <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-md space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-lg font-black text-slate-900 flex items-center gap-2 tracking-tight">
                <BarChart2 className="w-5 h-5 text-emerald-600" />
                Tiến Độ Học Tập Cá Nhân
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-0.5">Tỷ lệ bài học đã hoàn thành theo môn học</p>
            </div>
            <Link href="/progress" className="text-xs font-extrabold text-emerald-700 hover:underline">
              Chi tiết →
            </Link>
          </div>

          {loading ? (
            <p className="text-xs text-slate-400 font-bold">Đang tải dữ liệu tiến độ...</p>
          ) : progressData?.progressBySubject?.length > 0 ? (
            <div className="space-y-4">
              {progressData.progressBySubject.map((item: any) => (
                <div key={item.subject._id} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-extrabold">
                    <span className="text-slate-900">{item.subject.name} (Lớp {item.subject.grade})</span>
                    <span className="text-purple-700">{item.completedLessons}/{item.totalLessons} bài ({item.percentage}%)</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200/60 p-0.5 shadow-inner">
                    <div
                      className="h-full bg-gradient-to-r from-purple-600 to-indigo-600 rounded-full transition-all duration-500 shadow-xs"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 bg-slate-50/80 rounded-2xl border border-dashed border-slate-200 space-y-1">
              <CheckCircle2 className="w-8 h-8 text-slate-400 mx-auto mb-1" />
              <p className="text-xs font-extrabold text-slate-700">Chưa ghi nhận tiến độ học tập</p>
              <p className="text-[11px] text-slate-500 font-medium">Chọn môn học ở trên để hoàn thành các bài học và tích lũy điểm nhé!</p>
            </div>
          )}
        </div>

        {/* Quick Access: Bookmarks & Practice */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 rounded-3xl text-white flex flex-col justify-between space-y-6 border border-indigo-900/50 shadow-xl">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-purple-900/80 text-purple-300 flex items-center justify-center font-bold border border-purple-500/30">
                <Award className="w-6 h-6 text-amber-400" />
              </div>
              <h3 className="text-lg font-black tracking-tight">Đề Thi Trắc Nghiệm 30 Câu</h3>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                Luyện đề 45 phút chuẩn cấu trúc GDĐT. Chấm điểm tự động và AI Tutor phân tích lỗ hổng chi tiết cho em!
              </p>
            </div>

            <Link
              href="/tests"
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs rounded-xl text-center shadow-md shadow-purple-600/30 transition-all flex items-center justify-center gap-2"
            >
              Vào Luyện Đề Thi Ngay <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Saved Bookmarks Preview */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-md space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h4 className="text-xs font-black text-slate-900 flex items-center gap-1.5 uppercase">
                <Bookmark className="w-4 h-4 text-amber-500 fill-amber-500" /> Bài Học Đã Lưu
              </h4>
              <Link href="/profile" className="text-[11px] text-purple-700 font-extrabold hover:underline">
                Xem tất cả ({bookmarks.length})
              </Link>
            </div>

            {bookmarks.length > 0 ? (
              <div className="space-y-2">
                {bookmarks.slice(0, 3).map((b: any) => (
                  <Link
                    key={b._id}
                    href={`/lessons/${b._id}`}
                    className="block p-3 rounded-xl border border-slate-100 hover:bg-purple-50/50 hover:border-purple-200 transition-all"
                  >
                    <p className="text-xs font-extrabold text-slate-800 line-clamp-1">{b.title}</p>
                    <span className="text-[10px] text-purple-700 font-bold">{b.subjectId?.name}</span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic py-3 text-center">Chưa lưu bài học nào</p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
