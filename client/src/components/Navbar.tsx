'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { BookOpen, GraduationCap, BarChart2, Shield, LogOut, Menu, X, Search, User as UserIcon, Sparkles, ChevronDown, Flame, Zap } from 'lucide-react';
import api from '@/lib/api';

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setShowSearchDropdown(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await api.get(`/subjects/search?q=${encodeURIComponent(searchQuery.trim())}`);
        setSearchResults(res.data.lessons || []);
        setShowSearchDropdown(true);
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  return (
    <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-2xl border-b border-white/10 text-white shadow-2xl transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 font-extrabold text-lg text-white tracking-tight shrink-0 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-500 flex items-center justify-center text-white font-black text-base shadow-md shadow-purple-500/40 group-hover:scale-110 transition-transform">
              S
            </div>
            <span className="text-white font-black text-xl tracking-tight">
              Study<span className="bg-gradient-to-r from-purple-400 via-indigo-300 to-cyan-300 bg-clip-text text-transparent">AI</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-extrabold bg-purple-950/80 text-purple-300 px-2 py-0.5 rounded-full border border-purple-500/30">
              <Sparkles className="w-3 h-3 text-amber-300 animate-spin" /> 3D AI
            </span>
          </Link>

          {/* Search Bar */}
          <div className="relative flex-1 max-w-md hidden md:block">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Tìm kiếm bài học (ví dụ: Đạo hàm, Tích phân)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => searchQuery.trim() && setShowSearchDropdown(true)}
                className="w-full bg-slate-900/90 border border-white/15 rounded-full pl-10 pr-10 py-2 text-xs text-white placeholder-slate-400 focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 transition-all shadow-inner"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-slate-500 bg-white/5 px-1.5 py-0.5 rounded border border-white/10">
                ⌘K
              </span>
            </div>

            {showSearchDropdown && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900/95 backdrop-blur-2xl rounded-2xl border border-white/15 shadow-2xl z-50 overflow-hidden max-h-80 overflow-y-auto divide-y divide-white/10">
                {isSearching ? (
                  <div className="p-4 text-center text-xs text-slate-400 font-semibold">Đang tìm kiếm bài học...</div>
                ) : searchResults.length > 0 ? (
                  <div>
                    {searchResults.map((lesson) => (
                      <Link
                        key={lesson._id}
                        href={`/lessons/${lesson._id}`}
                        onClick={() => {
                          setShowSearchDropdown(false);
                          setSearchQuery('');
                        }}
                        className="block p-3 hover:bg-white/5 transition-colors"
                      >
                        <p className="text-xs font-bold text-white">{lesson.title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] font-bold text-purple-300 bg-purple-950/80 px-2 py-0.5 rounded-md border border-purple-800">
                            {lesson.subjectId?.name || 'Môn học'} (Lớp {lesson.subjectId?.grade || 10})
                          </span>
                          <span className="text-[10px] text-slate-400 line-clamp-1">{lesson.summary}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 text-center text-xs text-slate-400 font-medium">Không tìm thấy bài học phù hợp</div>
                )}
              </div>
            )}
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-5 text-xs font-bold text-slate-300">
            <Link href="/subjects" className="hover:text-white hover:bg-white/5 px-2.5 py-1.5 rounded-xl transition-all flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-purple-400" /> Môn Học
            </Link>
            <Link href="/tests" className="hover:text-white hover:bg-white/5 px-2.5 py-1.5 rounded-xl transition-all flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-cyan-400" /> Đề Thi 45 Phút
            </Link>
            {user && (
              <Link href="/progress" className="hover:text-white hover:bg-white/5 px-2.5 py-1.5 rounded-xl transition-all flex items-center gap-1.5">
                <BarChart2 className="w-4 h-4 text-emerald-400" /> Tiến Độ
              </Link>
            )}
            {user && ['teacher', 'admin'].includes(user.role) && (
              <Link href="/admin" className="text-purple-200 bg-purple-900/60 hover:bg-purple-800/80 px-3 py-1.5 rounded-full border border-purple-500/40 flex items-center gap-1.5 transition-all shadow-xs">
                <Shield className="w-4 h-4 text-purple-300" /> {user.role === 'teacher' ? 'Giảng Viên' : 'Quản Trị'}
              </Link>
            )}
          </nav>

          {/* Auth / Profile */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3 pl-3 border-l border-white/10">
                {user.role === 'student' && (
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold bg-amber-500/15 text-amber-300 px-2.5 py-1 rounded-full border border-amber-500/30">
                      <Flame className="w-3.5 h-3.5 fill-amber-400 text-amber-400 animate-bounce" /> 7 Ngày
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold bg-purple-500/15 text-purple-300 px-2.5 py-1 rounded-full border border-purple-500/30">
                      <Zap className="w-3.5 h-3.5 fill-purple-400 text-purple-400" /> +350 XP
                    </span>
                  </div>
                )}
                <Link href="/profile" className="flex items-center gap-2.5 hover:bg-white/10 p-1.5 pr-3 rounded-full transition-all border border-white/10 group">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 text-white font-extrabold flex items-center justify-center text-xs shadow-md">
                    {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div className="text-left leading-tight">
                    <p className="text-xs font-bold text-white max-w-[100px] truncate">{user.name}</p>
                    <span className="text-[10px] font-extrabold text-purple-300">
                      {user.role === 'teacher' ? 'Giảng viên' : user.role === 'admin' ? 'Quản trị' : `Lớp ${user.grade}`}
                    </span>
                  </div>
                </Link>
                <button
                  onClick={logout}
                  className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-full transition-colors"
                  title="Đăng xuất"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="px-4 py-2 text-xs font-bold text-slate-300 hover:text-white hover:bg-white/10 rounded-full transition-all border border-white/20">
                  Đăng Nhập
                </Link>
                <Link href="/register" className="px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 rounded-full transition-all shadow-md shadow-purple-600/30 hover:scale-105">
                  Đăng Ký
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden p-2 text-white rounded-xl hover:bg-white/10">
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/10 bg-slate-950/95 backdrop-blur-2xl px-4 py-4 space-y-3 text-xs font-bold animate-in slide-in-from-top-2">
          <Link href="/subjects" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-200 hover:text-white">Môn Học (Khối 10–12)</Link>
          <Link href="/tests" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-200 hover:text-white">Đề Thi 30 Câu</Link>
          {user && <Link href="/progress" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-200 hover:text-white">Tiến Độ Học Tập</Link>}
          {user && ['teacher', 'admin'].includes(user.role) && (
            <Link href="/admin" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-purple-300 font-extrabold">Trang Quản Lý ({user.role === 'teacher' ? 'Giảng Viên' : 'Admin'})</Link>
          )}
          <div className="pt-3 border-t border-white/10">
            {user ? (
              <button onClick={() => { logout(); setMobileMenuOpen(false); }} className="w-full py-2 text-rose-300 font-bold flex items-center justify-center gap-1.5 bg-rose-500/10 rounded-xl">
                <LogOut className="w-4 h-4" /> Đăng xuất ({user.name})
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="text-center py-2.5 border border-white/20 text-slate-200 font-bold rounded-xl">Đăng Nhập</Link>
                <Link href="/register" onClick={() => setMobileMenuOpen(false)} className="text-center py-2.5 bg-purple-600 text-white font-bold rounded-xl shadow-xs">Đăng Ký</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
