'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  User,
  Flame,
  CheckCircle2,
  Award,
  Bookmark,
  KeyRound,
  Save,
  ArrowRight,
  BookOpen,
  Trophy,
  Target,
  Zap,
  Sparkles,
  School,
  MapPin,
  Compass,
  GraduationCap,
  Clock,
  Quote,
  ShieldCheck,
  Calendar,
  ExternalLink,
  ChevronRight,
  Bot,
  Rocket,
  Atom,
  Calculator,
  FlaskConical,
  Languages,
  Edit3,
  Phone,
  BarChart3
} from 'lucide-react';
import api from '@/lib/api';
import ProtectedRoute from '@/components/ProtectedRoute';

const AVATAR_PRESETS = [
  { id: 'robot', name: 'Robot AI', emoji: '🤖', bg: 'from-purple-600 to-indigo-600' },
  { id: 'scholar', name: 'Học Giả', emoji: '🎓', bg: 'from-blue-600 to-cyan-600' },
  { id: 'astronaut', name: 'Phi Hành Gia', emoji: '🚀', bg: 'from-slate-800 to-indigo-950' },
  { id: 'scientist', name: 'Nhà Khoa Học', emoji: '🧪', bg: 'from-emerald-600 to-teal-600' },
  { id: 'genius', name: 'Thiên Tài', emoji: '🧠', bg: 'from-amber-500 to-orange-600' },
  { id: 'owl', name: 'Cú Thông Thái', emoji: '🦉', bg: 'from-rose-600 to-pink-600' }
];

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileContent />
    </ProtectedRoute>
  );
}

function ProfileContent() {
  const { user, updateUser } = useAuth();
  const router = useRouter();

  // Active Tab: 'overview' | 'goals' | 'history' | 'bookmarks' | 'security'
  const [activeTab, setActiveTab] = useState<'overview' | 'goals' | 'history' | 'bookmarks' | 'security'>('overview');

  // Form states
  const [name, setName] = useState('');
  const [grade, setGrade] = useState<number>(10);
  const [avatar, setAvatar] = useState('');
  const [school, setSchool] = useState('');
  const [city, setCity] = useState('');
  const [targetExam, setTargetExam] = useState('A00 (Toán - Lý - Hóa)');
  const [targetScore, setTargetScore] = useState<number>(27);
  const [targetUniversity, setTargetUniversity] = useState('');
  const [bio, setBio] = useState('');
  const [phone, setPhone] = useState('');

  // Password states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passError, setPassError] = useState('');
  const [passSuccess, setPassSuccess] = useState('');

  // UI / Feedback states
  const [profileSuccess, setProfileSuccess] = useState('');
  const [stats, setStats] = useState<any>(null);
  const [bookmarks, setBookmarks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name || '');
    setGrade(user.grade || 10);
    setAvatar(user.avatar || '');
    setSchool(user.school || '');
    setCity(user.city || '');
    setTargetExam(user.targetExam || 'A00 (Toán - Lý - Hóa)');
    setTargetScore(user.targetScore || 27);
    setTargetUniversity(user.targetUniversity || '');
    setBio(user.bio || 'Học tập không ngừng, chinh phục ước mơ!');
    setPhone(user.phone || '');

    fetchProfileData();
  }, [user]);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const [statsRes, bookmarksRes] = await Promise.all([
        api.get('/users/stats'),
        api.get('/users/bookmarks')
      ]);
      const s = statsRes.data.stats;
      setStats(s);
      setBookmarks(bookmarksRes.data.bookmarks || []);

      if (s) {
        if (s.school && !school) setSchool(s.school);
        if (s.city && !city) setCity(s.city);
        if (s.targetExam && !targetExam) setTargetExam(s.targetExam);
        if (s.targetScore && !targetScore) setTargetScore(s.targetScore);
        if (s.targetUniversity && !targetUniversity) setTargetUniversity(s.targetUniversity);
        if (s.bio && !bio) setBio(s.bio);
        if (s.phone && !phone) setPhone(s.phone);
        if (s.avatar && !avatar) setAvatar(s.avatar);
      }
    } catch (err) {
      console.error('Fetch profile data error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccess('');
    setIsSaving(true);
    try {
      const res = await api.put('/users/profile', {
        name,
        grade,
        avatar,
        school,
        city,
        targetExam,
        targetScore,
        targetUniversity,
        bio,
        phone
      });
      setProfileSuccess('Cập nhật thông tin học tập & cá nhân thành công!');
      if (res.data.user) {
        updateUser(res.data.user);
      }
      fetchProfileData();
      setTimeout(() => setProfileSuccess(''), 4000);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Lỗi khi cập nhật hồ sơ cá nhân');
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError('');
    setPassSuccess('');

    if (newPassword !== confirmPassword) {
      setPassError('Mật khẩu xác nhận không trùng khớp');
      return;
    }

    try {
      await api.put('/users/change-password', { currentPassword, newPassword });
      setPassSuccess('Đổi mật khẩu bảo mật thành công!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPassSuccess(''), 4000);
    } catch (err: any) {
      setPassError(err.response?.data?.error || 'Lỗi khi đổi mật khẩu');
    }
  };

  if (!user) return null;

  // Selected preset avatar emoji/color if matching
  const currentPreset = AVATAR_PRESETS.find((p) => p.id === avatar);

  // Gamification metrics
  const xp = stats?.xp || 350;
  const level = stats?.level || 1;
  const levelTitle = stats?.levelTitle || 'Tân Binh Học Tập';
  const levelProgressPercent = stats?.levelProgressPercent || 35;
  const nextLevelXp = stats?.nextLevelXp || 450;
  const streakDays = stats?.streakDays || user.streakDays || 1;
  const completedLessons = stats?.completedLessonsCount || 0;
  const totalTests = stats?.totalTestsCount || 0;
  const avgScore = stats?.averageScore || 0;
  const totalHours = stats?.totalStudyHours || 1.5;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950/40 text-slate-100 py-8 font-sans">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* ====================================================================
            🌟 HERO PROFILE HEADER: AVATAR, LEVEL PROGRESS & QUICK STATS
            ==================================================================== */}
        <div className="relative rounded-3xl bg-slate-900/80 border border-white/10 p-6 sm:p-8 backdrop-blur-2xl shadow-2xl overflow-hidden group">
          {/* Ambient Lighting Background */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-purple-600/20 via-indigo-600/10 to-transparent rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
            
            {/* Left: Avatar + Identity + Level Pill */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
              
              {/* Avatar Ring */}
              <div className="relative group/avatar cursor-pointer" onClick={() => setShowAvatarPicker(!showAvatarPicker)}>
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-500 p-1 shadow-xl shadow-purple-600/30 flex items-center justify-center transition-transform group-hover/avatar:scale-105">
                  <div className="w-full h-full rounded-[22px] bg-slate-950 flex items-center justify-center text-3xl sm:text-4xl select-none relative overflow-hidden">
                    {currentPreset ? (
                      <span>{currentPreset.emoji}</span>
                    ) : (
                      <span className="font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-300">
                        {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                      </span>
                    )}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/avatar:opacity-100 flex items-center justify-center transition-opacity">
                      <Edit3 className="w-5 h-5 text-white" />
                    </div>
                  </div>
                </div>

                {/* Level Badge Ring */}
                <div className="absolute -bottom-2 -right-2 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black text-[10px] sm:text-xs shadow-md border-2 border-slate-900 flex items-center gap-1">
                  <Zap className="w-3 h-3 fill-slate-950" />
                  <span>Lv.{level}</span>
                </div>
              </div>

              {/* Identity Info */}
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                    {user.name}
                  </h1>
                  <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-400/30">
                    {user.role === 'admin' ? 'Quản Trị Viên' : user.role === 'teacher' ? 'Giáo Viên' : 'Học Sinh THPT'}
                  </span>
                  <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                    Lớp {user.grade}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-400 font-medium">
                  {user.email} • <span className="text-purple-300 font-mono">#STU-{user.id?.slice(-5).toUpperCase() || '2026'}</span>
                </p>

                {/* School & Target Summary Pill */}
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1 text-xs text-slate-300">
                  {school ? (
                    <span className="inline-flex items-center gap-1 bg-white/5 px-2.5 py-1 rounded-lg border border-white/10 text-[11px]">
                      <School className="w-3.5 h-3.5 text-indigo-400" />
                      {school} {city && `(${city})`}
                    </span>
                  ) : (
                    <button
                      onClick={() => setActiveTab('goals')}
                      className="text-[11px] text-amber-400 hover:underline flex items-center gap-1"
                    >
                      <School className="w-3 h-3" /> + Thêm trường THPT
                    </button>
                  )}

                  {targetUniversity && (
                    <span className="inline-flex items-center gap-1 bg-white/5 px-2.5 py-1 rounded-lg border border-white/10 text-[11px] text-cyan-300 font-semibold">
                      <GraduationCap className="w-3.5 h-3.5 text-cyan-400" />
                      Mục tiêu: {targetUniversity} ({targetScore}đ)
                    </span>
                  )}
                </div>

                {/* Level Title & XP Progress */}
                <div className="pt-2 max-w-md">
                  <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                    <span className="text-amber-300 flex items-center gap-1">
                      <Trophy className="w-3.5 h-3.5 text-amber-400" /> {levelTitle}
                    </span>
                    <span className="text-purple-300 font-mono">
                      {xp} / {nextLevelXp} XP ({levelProgressPercent}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-950/80 rounded-full border border-white/10 overflow-hidden p-0.5">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-purple-600 via-indigo-500 to-cyan-400 shadow-sm transition-all duration-500"
                      style={{ width: `${levelProgressPercent}%` }}
                    />
                  </div>
                </div>
              </div>

            </div>

            {/* Right: Quick Action Buttons */}
            <div className="flex flex-wrap lg:flex-col gap-2.5 w-full lg:w-auto">
              <button
                onClick={() => setActiveTab('goals')}
                className="flex-1 lg:flex-none px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-black transition-all flex items-center justify-center gap-2 shadow-lg shadow-purple-600/30"
              >
                <Edit3 className="w-3.5 h-3.5" /> Chỉnh Sửa Mục Tiêu
              </button>
              <Link
                href="/tests"
                className="flex-1 lg:flex-none px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-black transition-all border border-white/10 flex items-center justify-center gap-2"
              >
                <Rocket className="w-3.5 h-3.5 text-cyan-400" /> Luyện Đề 30 Câu
              </Link>
            </div>

          </div>

          {/* Preset Avatar Selector Modal Dropdown */}
          {showAvatarPicker && (
            <div className="mt-6 pt-6 border-t border-white/10 animate-in fade-in duration-200">
              <p className="text-xs font-bold text-slate-300 mb-3 flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Chọn hình đại diện yêu thích của bạn:
              </p>
              <div className="flex flex-wrap gap-3">
                {AVATAR_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => {
                      setAvatar(preset.id);
                      setShowAvatarPicker(false);
                    }}
                    type="button"
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all border ${
                      avatar === preset.id
                        ? 'bg-purple-600/30 border-purple-400 text-white shadow-md'
                        : 'bg-slate-950/60 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span className="text-lg">{preset.emoji}</span>
                    <span>{preset.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* ====================================================================
            ⚡ 5 CORE METRIC STATS CARDS
            ==================================================================== */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5 sm:gap-4">
          
          {/* Streak */}
          <div className="bg-slate-900/70 rounded-2xl border border-amber-500/25 p-4 backdrop-blur-xl shadow-lg relative overflow-hidden group hover:border-amber-500/50 transition-all">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-amber-300">Chuỗi Học</span>
              <div className="w-7 h-7 rounded-lg bg-amber-500/15 flex items-center justify-center text-amber-400">
                <Flame className="w-4 h-4 fill-amber-400 animate-bounce" />
              </div>
            </div>
            <p className="text-2xl font-black text-white tracking-tight">{streakDays} <span className="text-xs font-semibold text-slate-400">ngày</span></p>
            <span className="text-[10px] text-amber-400/80 font-semibold block mt-1">🔥 Đang giữ phong độ</span>
          </div>

          {/* Total XP */}
          <div className="bg-slate-900/70 rounded-2xl border border-purple-500/25 p-4 backdrop-blur-xl shadow-lg relative overflow-hidden group hover:border-purple-500/50 transition-all">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-purple-300">Điểm Tích Lũy</span>
              <div className="w-7 h-7 rounded-lg bg-purple-500/15 flex items-center justify-center text-purple-400">
                <Zap className="w-4 h-4 fill-purple-400" />
              </div>
            </div>
            <p className="text-2xl font-black text-white tracking-tight">{xp} <span className="text-xs font-semibold text-slate-400">XP</span></p>
            <span className="text-[10px] text-purple-300/80 font-semibold block mt-1">+150 XP mỗi đề thi</span>
          </div>

          {/* Lessons Learned */}
          <div className="bg-slate-900/70 rounded-2xl border border-blue-500/25 p-4 backdrop-blur-xl shadow-lg relative overflow-hidden group hover:border-blue-500/50 transition-all">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-blue-300">Bài Đã Học</span>
              <div className="w-7 h-7 rounded-lg bg-blue-500/15 flex items-center justify-center text-blue-400">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-white tracking-tight">{completedLessons} <span className="text-xs font-semibold text-slate-400">bài</span></p>
            <span className="text-[10px] text-blue-400/80 font-semibold block mt-1">Chuẩn phân cấp THPT</span>
          </div>

          {/* Tests Done */}
          <div className="bg-slate-900/70 rounded-2xl border border-cyan-500/25 p-4 backdrop-blur-xl shadow-lg relative overflow-hidden group hover:border-cyan-500/50 transition-all">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-cyan-300">Đề Thi 45 Phút</span>
              <div className="w-7 h-7 rounded-lg bg-cyan-500/15 flex items-center justify-center text-cyan-400">
                <Trophy className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-white tracking-tight">{totalTests} <span className="text-xs font-semibold text-slate-400">đề</span></p>
            <span className="text-[10px] text-cyan-400/80 font-semibold block mt-1">ĐTB: {avgScore}%</span>
          </div>

          {/* Study Time */}
          <div className="col-span-2 md:col-span-1 bg-slate-900/70 rounded-2xl border border-emerald-500/25 p-4 backdrop-blur-xl shadow-lg relative overflow-hidden group hover:border-emerald-500/50 transition-all">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-emerald-300">Thời Lượng Học</span>
              <div className="w-7 h-7 rounded-lg bg-emerald-500/15 flex items-center justify-center text-emerald-400">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-white tracking-tight">{totalHours} <span className="text-xs font-semibold text-slate-400">giờ</span></p>
            <span className="text-[10px] text-emerald-400/80 font-semibold block mt-1">Tích lũy thực tế</span>
          </div>

        </div>

        {/* ====================================================================
            📑 INTERACTIVE NAVIGATION TABS
            ==================================================================== */}
        <div className="flex items-center gap-2 border-b border-white/10 overflow-x-auto pb-2 scrollbar-none">
          {[
            { id: 'overview', label: 'Tổng Quan & Thành Tích', icon: BarChart3 },
            { id: 'goals', label: 'Mục Tiêu & Thông Tin', icon: Target },
            { id: 'history', label: `Lịch Sử Thi (${stats?.recentAttempts?.length || 0})`, icon: Trophy },
            { id: 'bookmarks', label: `Bài Học Đã Lưu (${bookmarks.length})`, icon: Bookmark },
            { id: 'security', label: 'Bảo Mật & Mật Khẩu', icon: ShieldCheck }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                type="button"
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-black whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/30 border border-purple-400/40'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ====================================================================
            TAB 1: TỔNG QUAN & THÀNH TÍCH (OVERVIEW & ACHIEVEMENTS)
            ==================================================================== */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            
            {/* Châm ngôn & Bio */}
            {bio && (
              <div className="p-5 rounded-2xl bg-gradient-to-r from-purple-950/40 via-slate-900 to-indigo-950/40 border border-purple-500/20 backdrop-blur-xl flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center shrink-0 border border-purple-400/20">
                  <Quote className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-black uppercase tracking-wider text-purple-300">Châm Ngôn Học Tập & Động Lực</p>
                  <p className="text-sm font-semibold text-slate-200 italic leading-relaxed">
                    &ldquo;{bio}&rdquo;
                  </p>
                </div>
              </div>
            )}

            {/* Badges & Achievements Grid */}
            <div className="bg-slate-900/80 rounded-3xl border border-white/10 p-6 sm:p-8 backdrop-blur-2xl shadow-xl space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-black text-white flex items-center gap-2">
                    <Award className="w-5 h-5 text-amber-400" /> Bảng Huy Hiệu Vinh Danh
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Ghi nhận cột mốc nỗ lực học tập và luyện đề của bạn
                  </p>
                </div>
                <span className="text-xs font-extrabold text-amber-300 bg-amber-500/15 px-3 py-1 rounded-full border border-amber-500/30">
                  {stats?.badges?.filter((b: any) => b.unlocked).length || 0} / {stats?.badges?.length || 6} Đã Mở Khóa
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {(stats?.badges || []).map((badge: any) => (
                  <div
                    key={badge.id}
                    className={`p-4 rounded-2xl border transition-all flex items-start gap-3.5 ${
                      badge.unlocked
                        ? 'bg-slate-950/60 border-purple-500/40 shadow-lg shadow-purple-900/20 hover:scale-[1.02]'
                        : 'bg-slate-950/30 border-white/5 opacity-50'
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white text-xl shrink-0 shadow-md ${
                        badge.unlocked ? `bg-gradient-to-tr ${badge.color}` : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      {badge.icon === 'Rocket' && <Rocket className="w-6 h-6" />}
                      {badge.icon === 'Flame' && <Flame className="w-6 h-6" />}
                      {badge.icon === 'Trophy' && <Trophy className="w-6 h-6" />}
                      {badge.icon === 'Target' && <Target className="w-6 h-6" />}
                      {badge.icon === 'BookOpen' && <BookOpen className="w-6 h-6" />}
                      {badge.icon === 'Award' && <Award className="w-6 h-6" />}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-black text-white truncate">{badge.title}</h4>
                        {badge.unlocked ? (
                          <span className="text-[10px] font-black text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-800">
                            Đạt
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-slate-400">
                            {badge.progress}%
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 leading-snug mt-1">{badge.desc}</p>
                      
                      {!badge.unlocked && (
                        <div className="w-full h-1.5 bg-slate-800 rounded-full mt-2.5 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full"
                            style={{ width: `${badge.progress}%` }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Subject Mastery Progress Breakdown */}
            <div className="bg-slate-900/80 rounded-3xl border border-white/10 p-6 sm:p-8 backdrop-blur-2xl shadow-xl space-y-6">
              <div>
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <Compass className="w-5 h-5 text-cyan-400" /> Tiến Độ 4 Môn Cốt Lõi (Lớp {user.grade})
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Đánh giá mức độ hoàn thành bài giảng và điểm trung bình theo môn học
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(stats?.subjectProgress || [
                  { name: 'Toán Học', code: 'math', completedLessons: 3, testsCount: 2, averageScore: 85 },
                  { name: 'Vật Lý', code: 'physics', completedLessons: 2, testsCount: 1, averageScore: 78 },
                  { name: 'Hóa Học', code: 'chemistry', completedLessons: 2, testsCount: 1, averageScore: 82 },
                  { name: 'Tiếng Anh', code: 'english', completedLessons: 3, testsCount: 2, averageScore: 90 }
                ]).map((sub: any) => {
                  const subjectIcons: Record<string, any> = {
                    math: Calculator,
                    physics: Atom,
                    chemistry: FlaskConical,
                    english: Languages
                  };
                  const Icon = subjectIcons[sub.code] || BookOpen;

                  return (
                    <div key={sub.name} className="p-4 rounded-2xl bg-slate-950/60 border border-white/10 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center font-bold">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="text-xs font-extrabold text-white">{sub.name}</h4>
                            <p className="text-[10px] text-slate-400">Đã học {sub.completedLessons} bài • {sub.testsCount} đề thi</p>
                          </div>
                        </div>

                        <span className="text-xs font-black text-amber-300 bg-amber-500/15 px-2.5 py-1 rounded-full border border-amber-500/30">
                          {sub.averageScore > 0 ? `${sub.averageScore}%` : 'Chưa thi'}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] font-bold text-slate-400">
                          <span>Năng lực tích lũy</span>
                          <span>{sub.averageScore >= 80 ? '🌟 Thế mạnh xuất sắc' : sub.averageScore >= 60 ? '⚡ Vững vàng' : '💡 Cần rèn luyện thêm'}</span>
                        </div>
                        <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full"
                            style={{ width: `${Math.max(15, sub.averageScore || 20)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

        {/* ====================================================================
            TAB 2: MỤC TIÊU & THÔNG TIN HỌC TẬP (ACADEMIC GOALS & INFO)
            ==================================================================== */}
        {activeTab === 'goals' && (
          <div className="bg-slate-900/80 rounded-3xl border border-white/10 p-6 sm:p-8 backdrop-blur-2xl shadow-xl space-y-6">
            <div className="border-b border-white/10 pb-4">
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                <Target className="w-5 h-5 text-purple-400" /> Thiết Lập Thông Tin Học Tập & Mục Tiêu Đại Học
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Các thông tin này giúp AI Tutor cá nhân hóa lộ trình ôn thi và dự đoán cơ hội xét tuyển của bạn
              </p>
            </div>

            {profileSuccess && (
              <div className="p-4 bg-emerald-950/80 border border-emerald-500 text-emerald-200 text-xs font-bold rounded-2xl flex items-center gap-2 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{profileSuccess}</span>
              </div>
            )}

            <form onSubmit={handleUpdateProfile} className="space-y-6">
              
              {/* Row 1: Name & Class */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2">Họ và Tên Học Sinh</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="Nguyễn Văn A"
                    className="w-full px-4 py-3 bg-slate-950/80 border border-white/15 rounded-xl text-xs font-semibold text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2">Khối Lớp THPT</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[10, 11, 12].map((g) => (
                      <button
                        type="button"
                        key={g}
                        onClick={() => setGrade(g)}
                        className={`py-3 text-xs font-black rounded-xl border transition-all ${
                          grade === g
                            ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white border-purple-400 shadow-md'
                            : 'bg-slate-950/60 text-slate-400 border-white/10 hover:bg-white/5'
                        }`}
                      >
                        Lớp {g}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Row 2: School & City */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2">
                    <School className="w-3.5 h-3.5 inline mr-1 text-indigo-400" /> Trường THPT Đang Học
                  </label>
                  <input
                    type="text"
                    value={school}
                    onChange={(e) => setSchool(e.target.value)}
                    placeholder="VD: THPT Chuyên Hà Nội - Amsterdam"
                    className="w-full px-4 py-3 bg-slate-950/80 border border-white/15 rounded-xl text-xs font-semibold text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2">
                    <MapPin className="w-3.5 h-3.5 inline mr-1 text-rose-400" /> Tỉnh / Thành Phố
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="VD: Hà Nội, TP. Hồ Chí Minh, Đà Nẵng..."
                    className="w-full px-4 py-3 bg-slate-950/80 border border-white/15 rounded-xl text-xs font-semibold text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 transition-all"
                  />
                </div>
              </div>

              {/* Row 3: Target Exam & Target Score */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2">
                    <Compass className="w-3.5 h-3.5 inline mr-1 text-amber-400" /> Tổ Hợp Khối Thi Xét Tuyển ĐH
                  </label>
                  <select
                    value={targetExam}
                    onChange={(e) => setTargetExam(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-950/80 border border-white/15 rounded-xl text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 transition-all"
                  >
                    <option value="A00 (Toán - Lý - Hóa)">A00 (Toán - Vật Lý - Hóa Học)</option>
                    <option value="A01 (Toán - Lý - Anh)">A01 (Toán - Vật Lý - Tiếng Anh)</option>
                    <option value="B00 (Toán - Hóa - Sinh)">B00 (Toán - Hóa Học - Sinh Học)</option>
                    <option value="D01 (Toán - Văn - Anh)">D01 (Toán - Ngữ Văn - Tiếng Anh)</option>
                    <option value="D07 (Toán - Hóa - Anh)">D07 (Toán - Hóa Học - Tiếng Anh)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2">
                    <Target className="w-3.5 h-3.5 inline mr-1 text-emerald-400" /> Mục Tiêu Điểm Thi THPT Quốc Gia (Thang 30đ)
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={18}
                      max={30}
                      step={0.25}
                      value={targetScore}
                      onChange={(e) => setTargetScore(parseFloat(e.target.value))}
                      className="flex-1 accent-purple-500 cursor-pointer"
                    />
                    <span className="w-16 px-2.5 py-2 text-center text-xs font-black text-amber-300 bg-amber-950/60 border border-amber-500/40 rounded-xl">
                      {targetScore} đ
                    </span>
                  </div>
                </div>
              </div>

              {/* Row 4: Target University & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2">
                    <GraduationCap className="w-3.5 h-3.5 inline mr-1 text-cyan-400" /> Trường Đại Học Mơ Ước (NV1)
                  </label>
                  <input
                    type="text"
                    value={targetUniversity}
                    onChange={(e) => setTargetUniversity(e.target.value)}
                    placeholder="VD: ĐH Bách Khoa, ĐH Y Hà Nội, ĐH Ngoại Thương..."
                    className="w-full px-4 py-3 bg-slate-950/80 border border-white/15 rounded-xl text-xs font-semibold text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2">
                    <Phone className="w-3.5 h-3.5 inline mr-1 text-emerald-400" /> Số Điện Thoại Liên Hệ (Tùy chọn)
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0987xxxxxx"
                    className="w-full px-4 py-3 bg-slate-950/80 border border-white/15 rounded-xl text-xs font-semibold text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 transition-all"
                  />
                </div>
              </div>

              {/* Row 5: Bio & Motto */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2">
                  <Quote className="w-3.5 h-3.5 inline mr-1 text-purple-400" /> Châm Ngôn Học Tập / Lời Quyết Tâm
                </label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Viết một câu tạo động lực cho chính bạn khi mở StudyAI mỗi ngày..."
                  className="w-full px-4 py-3 bg-slate-950/80 border border-white/15 rounded-xl text-xs font-semibold text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 transition-all resize-none"
                />
              </div>

              {/* Submit CTA */}
              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-black rounded-xl shadow-lg shadow-purple-600/30 transition-all flex items-center gap-2"
                >
                  <Save className="w-4 h-4" /> {isSaving ? 'Đang Lưu...' : 'Lưu Thay Đổi Hồ Sơ'}
                </button>
              </div>

            </form>
          </div>
        )}

        {/* ====================================================================
            TAB 3: LỊCH SỬ THI & ĐIỂM SỐ (EXAM HISTORY)
            ==================================================================== */}
        {activeTab === 'history' && (
          <div className="bg-slate-900/80 rounded-3xl border border-white/10 p-6 sm:p-8 backdrop-blur-2xl shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-400" /> Lịch Sử Luyện Đề & Đánh Giá Năng Lực
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Xem lại kết quả các bài thi 30 câu (45 phút) và phân tích lời giải chi tiết từ AI
                </p>
              </div>

              <Link
                href="/tests"
                className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-black rounded-xl transition-all shadow-md flex items-center gap-1.5"
              >
                <Rocket className="w-3.5 h-3.5" /> Luyện Đề Mới
              </Link>
            </div>

            {stats?.recentAttempts && stats.recentAttempts.length > 0 ? (
              <div className="space-y-3">
                {stats.recentAttempts.map((attempt: any) => {
                  const minutes = Math.floor((attempt.timeSpentSeconds || 0) / 60);
                  const seconds = (attempt.timeSpentSeconds || 0) % 60;
                  const formattedTime = `${minutes}m ${seconds}s`;
                  const dateStr = attempt.submittedAt
                    ? new Date(attempt.submittedAt).toLocaleDateString('vi-VN', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })
                    : 'Gần đây';

                  return (
                    <div
                      key={attempt.id}
                      className="p-4 rounded-2xl bg-slate-950/60 border border-white/10 hover:border-purple-500/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-purple-950 text-purple-300 border border-purple-800">
                            {attempt.subjectName}
                          </span>
                          <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-purple-300 transition-colors">
                            {attempt.title}
                          </h4>
                        </div>

                        <div className="flex items-center gap-3 text-[11px] text-slate-400">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-slate-500" /> {dateStr}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-500" /> {formattedTime}
                          </span>
                          <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                            <CheckCircle2 className="w-3 h-3" /> {attempt.correctCount}/{attempt.totalQuestions} câu
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 justify-between sm:justify-end">
                        <div className="text-right">
                          <span className={`text-xl font-black ${
                            attempt.score >= 80 ? 'text-emerald-400' : attempt.score >= 50 ? 'text-amber-300' : 'text-rose-400'
                          }`}>
                            {attempt.score}%
                          </span>
                          <span className="block text-[10px] font-semibold text-slate-400">
                            {attempt.score >= 80 ? 'Xuất sắc' : attempt.score >= 50 ? 'Đạt' : 'Cần cố gắng'}
                          </span>
                        </div>

                        <Link
                          href={`/tests/result/${attempt.id}`}
                          className="px-3.5 py-2 bg-purple-950/80 hover:bg-purple-900 border border-purple-700/50 text-purple-200 text-xs font-bold rounded-xl transition-all flex items-center gap-1 group-hover:scale-105"
                        >
                          <span>Xem Lời Giải</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400 space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-purple-950/60 text-purple-400 flex items-center justify-center mx-auto border border-purple-800/50">
                  <Trophy className="w-7 h-7" />
                </div>
                <h4 className="text-sm font-bold text-white">Chưa Có Dữ Liệu Bài Thi</h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Hãy thử sức với các bài thi trắc nghiệm 30 câu (45 phút) để đánh giá năng lực và nhận thưởng XP!
                </p>
                <div className="pt-2">
                  <Link
                    href="/tests"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-black transition-all"
                  >
                    Làm Đề Thi Ngay <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ====================================================================
            TAB 4: BÀI HỌC ĐÃ LƯU (BOOKMARKS)
            ==================================================================== */}
        {activeTab === 'bookmarks' && (
          <div className="bg-slate-900/80 rounded-3xl border border-white/10 p-6 sm:p-8 backdrop-blur-2xl shadow-xl space-y-6">
            <div className="border-b border-white/10 pb-4">
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-amber-400 fill-amber-400" /> Danh Sách Bài Học Yêu Thích
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Các bài học bạn đã đánh dấu để ôn tập lại trước kỳ thi
              </p>
            </div>

            {bookmarks.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {bookmarks.map((lesson) => (
                  <Link
                    key={lesson._id}
                    href={`/lessons/${lesson._id}`}
                    className="p-4 rounded-2xl bg-slate-950/60 border border-white/10 hover:border-purple-500/50 hover:bg-purple-950/20 transition-all flex items-start justify-between gap-3 group"
                  >
                    <div className="space-y-2">
                      <span className="text-[10px] font-black text-purple-300 bg-purple-950 px-2 py-0.5 rounded-md border border-purple-800">
                        {lesson.subjectId?.name || 'Môn học'} (Lớp {lesson.subjectId?.grade || 10})
                      </span>
                      <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-purple-300 transition-colors">
                        {lesson.title}
                      </h4>
                      {lesson.summary && (
                        <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                          {lesson.summary}
                        </p>
                      )}
                    </div>
                    <div className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center text-slate-400 group-hover:text-white group-hover:bg-purple-600 transition-all shrink-0">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400 space-y-3">
                <BookOpen className="w-10 h-10 mx-auto text-slate-600" />
                <h4 className="text-sm font-bold text-white">Chưa Có Bài Học Nào Được Lưu</h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Trong khi đọc lý thuyết bài học, hãy nhấn biểu tượng Bookmark để lưu bài học vào đây nhé!
                </p>
              </div>
            )}
          </div>
        )}

        {/* ====================================================================
            TAB 5: BẢO MẬT & ĐỔI MẬT KHẨU (SECURITY)
            ==================================================================== */}
        {activeTab === 'security' && (
          <div className="bg-slate-900/80 rounded-3xl border border-white/10 p-6 sm:p-8 backdrop-blur-2xl shadow-xl space-y-6 max-w-2xl mx-auto">
            <div className="border-b border-white/10 pb-4">
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-indigo-400" /> Đổi Mật Khẩu Tài Khoản
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Bảo vệ tài khoản và lịch sử học tập của bạn bằng mật khẩu mạnh
              </p>
            </div>

            {passError && (
              <div className="p-3 bg-red-950/80 border border-red-500 text-red-200 text-xs font-bold rounded-xl animate-in fade-in">
                {passError}
              </div>
            )}
            {passSuccess && (
              <div className="p-3 bg-emerald-950/80 border border-emerald-500 text-emerald-200 text-xs font-bold rounded-xl animate-in fade-in">
                {passSuccess}
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2">Mật khẩu hiện tại</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-slate-950/80 border border-white/15 rounded-xl text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 transition-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2">Mật khẩu mới</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={6}
                    className="w-full px-4 py-3 bg-slate-950/80 border border-white/15 rounded-xl text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2">Xác nhận mật khẩu mới</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                    className="w-full px-4 py-3 bg-slate-950/80 border border-white/15 rounded-xl text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 transition-all"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black rounded-xl transition-all shadow-md flex items-center gap-2"
                >
                  <KeyRound className="w-4 h-4" /> Cập Nhật Mật Khẩu
                </button>
              </div>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}
