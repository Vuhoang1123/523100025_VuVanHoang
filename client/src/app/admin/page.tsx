'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { Shield, Users, BookOpen, GraduationCap, FileQuestion, PlusCircle, CheckCircle2, ShieldAlert, Trash2, Search, Wand2, Plus, Edit, Layers, Save, Sparkles, AlertTriangle, Check, X, MessageSquare, Flag } from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute requireTeacherOrAdmin={true}>
      <AdminContent />
    </ProtectedRoute>
  );
}

function AdminContent() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'curriculum' | 'questions' | 'ai_pending' | 'reports' | 'tests' | 'users' | 'stats'>('curriculum');
  const [adminData, setAdminData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const adminRequestId = useRef(0);

  // User Management State
  const [userSearch, setUserSearch] = useState('');
  const [userGradeFilter, setUserGradeFilter] = useState<string>('');
  const [usersList, setUsersList] = useState<any[]>([]);

  // Curriculum & Lesson Creation State
  const [selectedGrade, setSelectedGrade] = useState<number>(10);
  const [subjectsList, setSubjectsList] = useState<any[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [chaptersList, setChaptersList] = useState<any[]>([]);
  const [selectedChapterId, setSelectedChapterId] = useState<string>('');

  // Lesson Form
  const [lTitle, setLTitle] = useState('');
  const [lSummary, setLSummary] = useState('');
  const [lKeyConcepts, setLKeyConcepts] = useState('');
  const [lVideoUrl, setLVideoUrl] = useState('https://www.youtube-nocookie.com/embed/jfKfPfyJRdk');
  const [lVideoDuration, setLVideoDuration] = useState('15:00');
  const [lMarkdown, setLMarkdown] = useState('');
  const [lMsg, setLMsg] = useState('');

  // Chapter Form
  const [cTitle, setCTitle] = useState('');
  const [cMsg, setCMsg] = useState('');

  // Question Bank State
  const [questionsList, setQuestionsList] = useState<any[]>([]);
  const [qSubjectId, setQSubjectId] = useState('');
  const [qChapterId, setQChapterId] = useState('');
  const [qLessonId, setQLessonId] = useState('');
  const [questionChapters, setQuestionChapters] = useState<any[]>([]);
  const [qContent, setQContent] = useState('');
  const [qOptA, setQOptA] = useState('');
  const [qOptB, setQOptB] = useState('');
  const [qOptC, setQOptC] = useState('');
  const [qOptD, setQOptD] = useState('');
  const [qCorrect, setQCorrect] = useState(0);
  const [qDifficulty, setQDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [qExplanation, setQExplanation] = useState('');
  const [qMsg, setQMsg] = useState('');

  // Edit Question State
  const [editingQuestion, setEditingQuestion] = useState<any>(null);
  const [editContent, setEditContent] = useState('');
  const [editOptA, setEditOptA] = useState('');
  const [editOptB, setEditOptB] = useState('');
  const [editOptC, setEditOptC] = useState('');
  const [editOptD, setEditOptD] = useState('');
  const [editCorrect, setEditCorrect] = useState(0);
  const [editExplanation, setEditExplanation] = useState('');
  const [editDifficulty, setEditDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');

  // AI Pending Questions Audit Queue State
  const [pendingAIQuestions, setPendingAIQuestions] = useState<any[]>([]);
  const [aiGenSubjectId, setAiGenSubjectId] = useState('');
  const [aiGenCount, setAiGenCount] = useState(5);
  const [aiGenDifficulty, setAiGenDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [aiGenMsg, setAiGenMsg] = useState('');

  // User Reports Moderation Queue State
  const [reportsList, setReportsList] = useState<any[]>([]);
  const [reportStatusFilter, setReportStatusFilter] = useState<'pending' | 'resolved' | 'dismissed'>('pending');

  // Test Generator State
  const [autoTestTitle, setAutoTestTitle] = useState('');
  const [autoTestSubjectId, setAutoTestSubjectId] = useState('');
  const [autoTestGrade, setAutoTestGrade] = useState<number>(10);
  const [autoTestMsg, setAutoTestMsg] = useState('');
  const [isGeneratingAutoTest, setIsGeneratingAutoTest] = useState(false);

  const fetchAdminData = async () => {
    const requestId = ++adminRequestId.current;
    setLoading(true);
    setLoadError('');
    try {
      const promises: Promise<any>[] = [
        api.get('/admin/stats'),
        api.get(`/subjects?grade=${selectedGrade}`),
        api.get('/admin/questions'),
        api.get('/admin/questions/pending'),
        api.get('/reports')
      ];

      if (user?.role === 'admin') {
        promises.push(api.get('/admin/users'));
      }

      const results = await Promise.all(promises);
      if (requestId !== adminRequestId.current) return;
      setAdminData(results[0].data);
      const subs = results[1].data.subjects || [];
      setSubjectsList(subs);
      setQuestionsList(results[2].data.questions || []);
      setPendingAIQuestions(results[3].data.questions || []);
      setReportsList(results[4].data.reports || []);

      if (user?.role === 'admin' && results[5]) {
        setUsersList(results[5].data.users || []);
      }

      const preserveSubject = (previous: string) => subs.some((s: any) => s._id === previous) ? previous : (subs[0]?._id || '');
      setSelectedSubjectId(preserveSubject);
      setQSubjectId(preserveSubject);
      setAiGenSubjectId(preserveSubject);
      setAutoTestSubjectId(preserveSubject);
      setAutoTestGrade(selectedGrade);
    } catch (err) {
      if (requestId !== adminRequestId.current) return;
      setLoadError('Không thể tải dữ liệu quản trị. Vui lòng thử lại.');
      console.error('Failed to fetch admin data:', err);
    } finally {
      if (requestId === adminRequestId.current) setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
    return () => { adminRequestId.current++; };
  }, [selectedGrade]);

  // Fetch Chapters when subject changes
  useEffect(() => {
    let cancelled = false;
    setChaptersList([]);
    setSelectedChapterId('');
    const fetchChapters = async () => {
      if (!selectedSubjectId) return;
      try {
        const subObj = subjectsList.find(s => s._id === selectedSubjectId);
        if (subObj) {
          const res = await api.get(`/subjects/code/${subObj.code}?grade=${selectedGrade}`);
          if (cancelled) return;
          const chaps = res.data.chapters || [];
          setChaptersList(chaps);
          setSelectedChapterId(chaps[0]?._id || '');
        }
      } catch (err) {
        console.error('Fetch chapters error:', err);
      }
    };
    fetchChapters();
    return () => { cancelled = true; };
  }, [selectedSubjectId, subjectsList, selectedGrade]);

  useEffect(() => {
    let cancelled = false;
    setQuestionChapters([]);
    setQLessonId('');
    setQChapterId('');
    const subject = subjectsList.find(s => s._id === qSubjectId);
    if (subject) {
      api.get(`/subjects/code/${subject.code}?grade=${subject.grade}`)
        .then(res => { if (!cancelled) setQuestionChapters(res.data.chapters || []); })
        .catch(err => console.error('Fetch question chapters error:', err));
    }
    return () => { cancelled = true; };
  }, [qSubjectId, subjectsList]);

  const handleFilterUsers = async () => {
    try {
      let url = '/admin/users?';
      if (userSearch) url += `q=${encodeURIComponent(userSearch)}&`;
      if (userGradeFilter) url += `grade=${userGradeFilter}`;
      const res = await api.get(url);
      setUsersList(res.data.users || []);
    } catch (err) {
      console.error('Filter users error:', err);
    }
  };

  useEffect(() => {
    if (activeTab === 'users') handleFilterUsers();
  }, [userSearch, userGradeFilter, activeTab]);

  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    setLMsg('');
    if (!selectedSubjectId || !chaptersList.some(ch => ch._id === selectedChapterId)) {
      setLMsg('Vui lòng chọn môn học và chương hợp lệ trước khi tạo bài học');
      return;
    }
    try {
      const conceptsArray = lKeyConcepts.split(',').map(s => s.trim()).filter(Boolean);
      await api.post('/admin/lessons', {
        subjectId: selectedSubjectId,
        chapterId: selectedChapterId,
        title: lTitle,
        summary: lSummary || lTitle,
        keyConcepts: conceptsArray,
        videoUrl: lVideoUrl,
        videoDuration: lVideoDuration,
        contentMarkdown: lMarkdown || `## 1. Lý thuyết ${lTitle}\nNội dung lý thuyết bài học.`
      });

      setLMsg(`Tạo bài học "${lTitle}" thành công!`);
      setLTitle('');
      setLSummary('');
      setLKeyConcepts('');
      setLMarkdown('');
      fetchAdminData();
    } catch (err: any) {
      setLMsg(err.response?.data?.error || 'Lỗi khi tạo bài học mới');
    }
  };

  const handleDeleteLesson = async (lessonId: string, lessonTitle: string) => {
    if (!confirm(`Bạn có chắc chắn muốn xóa bài học "${lessonTitle}"?`)) return;
    try {
      await api.delete(`/admin/lessons/${lessonId}`);
      fetchAdminData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Lỗi khi xóa bài học');
    }
  };

  const handleDeleteChapter = async (chapterId: string, chapterTitle: string) => {
    if (!confirm(`Bạn có chắc chắn muốn xóa chương "${chapterTitle}" và TOÀN BỘ bài học thuộc chương này?`)) return;
    try {
      await api.delete(`/admin/chapters/${chapterId}`);
      fetchAdminData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Lỗi khi xóa chương');
    }
  };

  const handleCreateChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    setCMsg('');
    try {
      await api.post('/admin/chapters', {
        subjectId: selectedSubjectId,
        title: cTitle,
        order: chaptersList.length + 1
      });
      setCMsg(`Tạo chương "${cTitle}" thành công!`);
      setCTitle('');
      fetchAdminData();
    } catch (err: any) {
      setCMsg(err.response?.data?.error || 'Lỗi khi tạo chương mới');
    }
  };

  const handleCreateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setQMsg('');
    try {
      await api.post('/admin/questions', {
        subjectId: qSubjectId,
        chapterId: qChapterId || undefined,
        lessonId: qLessonId || undefined,
        content: qContent,
        options: [qOptA, qOptB, qOptC, qOptD],
        correctOption: Number(qCorrect),
        explanation: qExplanation,
        difficulty: qDifficulty
      });
      setQMsg('Tạo câu hỏi mới thành công!');
      setQContent('');
      setQOptA('');
      setQOptB('');
      setQOptC('');
      setQOptD('');
      setQExplanation('');
      fetchAdminData();
    } catch (err: any) {
      setQMsg(err.response?.data?.error || 'Lỗi khi tạo câu hỏi');
    }
  };

  const handleOpenEditModal = (q: any) => {
    setEditingQuestion(q);
    setEditContent(q.content || '');
    setEditOptA(q.options?.[0] || '');
    setEditOptB(q.options?.[1] || '');
    setEditOptC(q.options?.[2] || '');
    setEditOptD(q.options?.[3] || '');
    setEditCorrect(q.correctOption || 0);
    setEditExplanation(q.explanation || '');
    setEditDifficulty(q.difficulty || 'medium');
  };

  const handleSaveQuestionEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQuestion) return;
    try {
      await api.put(`/admin/questions/${editingQuestion._id}`, {
        content: editContent,
        options: [editOptA, editOptB, editOptC, editOptD],
        correctOption: Number(editCorrect),
        explanation: editExplanation,
        difficulty: editDifficulty
      });
      setEditingQuestion(null);
      fetchAdminData();
      alert('Đã cập nhật câu hỏi thành công!');
    } catch (err) {
      alert('Lỗi khi cập nhật câu hỏi');
    }
  };

  const handleTeacherGenerateAIQuestions = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiGenMsg('');
    try {
      const res = await api.post('/ai/generate-questions', {
        subjectId: aiGenSubjectId,
        count: aiGenCount,
        difficulty: aiGenDifficulty
      });
      setAiGenMsg(res.data.message || 'Đã sinh câu hỏi AI thành công!');
      fetchAdminData();
    } catch (err: any) {
      setAiGenMsg(err.response?.data?.error || 'Lỗi khi tạo câu hỏi bằng AI');
    }
  };

  const handleApproveAIQuestion = async (qId: string) => {
    try {
      await api.put(`/admin/questions/pending/${qId}/approve`, {});
      alert('Đã duyệt câu hỏi AI và thêm vào Ngân hàng câu hỏi!');
      fetchAdminData();
    } catch (err) {
      alert('Lỗi khi duyệt câu hỏi AI');
    }
  };

  const handleRejectAIQuestion = async (qId: string) => {
    if (!confirm('Loại bỏ câu hỏi AI này?')) return;
    try {
      await api.delete(`/admin/questions/pending/${qId}`);
      fetchAdminData();
    } catch (err) {
      alert('Lỗi khi loại bỏ câu hỏi AI');
    }
  };

  const handleUpdateReportStatus = async (reportId: string, status: 'resolved' | 'dismissed') => {
    try {
      await api.put(`/reports/${reportId}/status`, { status });
      fetchAdminData();
    } catch (err) {
      alert('Lỗi khi cập nhật trạng thái báo cáo');
    }
  };

  const handleAutoGenerateTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setAutoTestMsg('');

    const targetSubId = autoTestSubjectId || (subjectsList.length > 0 ? subjectsList[0]._id : '');
    if (!targetSubId) {
      setAutoTestMsg('Vui lòng chọn Môn học trước khi sinh đề thi!');
      return;
    }

    setIsGeneratingAutoTest(true);
    setAutoTestMsg('⏳ Đang gọi Gemini AI tạo 30 câu hỏi độc lập... Vui lòng chờ 5-10 giây!');

    try {
      const res = await api.post('/admin/tests/auto', {
        title: autoTestTitle || `Đề Thi 30 Câu Lớp ${autoTestGrade}`,
        subjectId: targetSubId,
        grade: autoTestGrade,
        durationMinutes: 45,
        easyCount: 10,
        mediumCount: 12,
        hardCount: 8
      });
      setAutoTestMsg(res.data.message || 'Tạo đề thi tự động 30 câu thành công!');
      setAutoTestTitle('');
      fetchAdminData();
    } catch (err: any) {
      setAutoTestMsg(err.response?.data?.error || 'Lỗi khi tự động tạo đề thi bằng Gemini AI');
    } finally {
      setIsGeneratingAutoTest(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa tài khoản này?')) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      handleFilterUsers();
    } catch (err) {
      alert('Không thể xóa tài khoản');
    }
  };

  const handleDeleteQuestion = async (qId: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa câu hỏi này?')) return;
    try {
      await api.delete(`/admin/questions/${qId}`);
      fetchAdminData();
    } catch (err) {
      alert('Không thể xóa câu hỏi');
    }
  };

  if (loading) {
    return <div className="max-w-6xl mx-auto p-12 text-center text-slate-500 font-semibold">Đang tải bảng điều khiển...</div>;
  }

  if (!user || !['admin', 'teacher'].includes(user.role)) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-red-50 border border-red-200 rounded-xl text-center space-y-4">
        <ShieldAlert className="w-12 h-12 text-red-500 mx-auto" />
        <h2 className="text-xl font-bold text-red-900">Quyền Truy Cập Bị Từ Chối</h2>
        <p className="text-xs text-red-700">Trang này chỉ dành riêng cho tài khoản Giảng viên và Quản trị viên.</p>
      </div>
    );
  }

  const stats = adminData?.stats || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {loadError && <div role="alert" className="p-3 rounded-xl bg-red-50 text-red-700 text-sm">
        {loadError} <button onClick={fetchAdminData} className="font-bold underline">Thử lại</button>
      </div>}
      {/* Admin Header */}
      <div className="border-b border-slate-200 pb-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
              <Shield className="w-6 h-6 text-purple-700" />
              {user.role === 'admin' ? 'Trang Quản Trị Hệ Thống' : 'Trang Quản Lý Giảng Viên'}
            </h1>
            <span className={`px-2.5 py-0.5 text-xs font-extrabold rounded-full border ${
              user.role === 'admin'
                ? 'bg-purple-100 text-purple-900 border-purple-300'
                : 'bg-blue-100 text-blue-900 border-blue-300'
            }`}>
              {user.role === 'admin' ? 'Quản trị viên' : 'Giảng viên'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">Quản lý bài học, kiểm duyệt AI, duyệt báo cáo & ngân hàng câu hỏi 30 câu</p>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 bg-slate-200 p-1 rounded-xl border border-slate-300 text-xs font-bold overflow-x-auto max-w-full">
          <button
            onClick={() => setActiveTab('curriculum')}
            className={`px-3 py-1.5 rounded-lg transition-all shrink-0 ${activeTab === 'curriculum' ? 'bg-white text-purple-900 shadow-xs' : 'text-slate-700 hover:text-slate-900'}`}
          >
            📚 Bài Học
          </button>
          <button
            onClick={() => setActiveTab('questions')}
            className={`px-3 py-1.5 rounded-lg transition-all shrink-0 ${activeTab === 'questions' ? 'bg-white text-purple-900 shadow-xs' : 'text-slate-700 hover:text-slate-900'}`}
          >
            ❓ Ngân Hàng Câu Hỏi ({questionsList.length})
          </button>
          <button
            onClick={() => setActiveTab('ai_pending')}
            className={`px-3 py-1.5 rounded-lg transition-all shrink-0 flex items-center gap-1.5 ${activeTab === 'ai_pending' ? 'bg-white text-purple-900 shadow-xs' : 'text-slate-700 hover:text-slate-900'}`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Duyệt Câu Hỏi AI ({pendingAIQuestions.length})
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-3 py-1.5 rounded-lg transition-all shrink-0 flex items-center gap-1.5 ${activeTab === 'reports' ? 'bg-white text-purple-900 shadow-xs' : 'text-slate-700 hover:text-slate-900'}`}
          >
            <Flag className="w-3.5 h-3.5 text-rose-500" />
            Báo Cáo Nội Dung ({reportsList.filter(r => r.status === 'pending').length})
          </button>
          <button
            onClick={() => setActiveTab('tests')}
            className={`px-3 py-1.5 rounded-lg transition-all shrink-0 ${activeTab === 'tests' ? 'bg-white text-purple-900 shadow-xs' : 'text-slate-700 hover:text-slate-900'}`}
          >
            📝 Đề Thi 30 Câu
          </button>
          {user.role === 'admin' && (
            <button
              onClick={() => setActiveTab('users')}
              className={`px-3 py-1.5 rounded-lg transition-all shrink-0 ${activeTab === 'users' ? 'bg-white text-purple-900 shadow-xs' : 'text-slate-700 hover:text-slate-900'}`}
            >
              👥 Học Sinh
            </button>
          )}
          <button
            onClick={() => setActiveTab('stats')}
            className={`px-3 py-1.5 rounded-lg transition-all shrink-0 ${activeTab === 'stats' ? 'bg-white text-purple-900 shadow-xs' : 'text-slate-700 hover:text-slate-900'}`}
          >
            📊 Báo Cáo Thống Kê
          </button>
        </div>
      </div>

      {/* TAB 1: CURRICULUM & LESSON CREATOR */}
      {activeTab === 'curriculum' && (
        <div className="space-y-6">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-700">Khối Lớp:</span>
              {[10, 11, 12].map((g) => (
                <button
                  key={g}
                  onClick={() => setSelectedGrade(g)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    selectedGrade === g
                      ? 'bg-purple-700 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Lớp {g}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-700">Môn Học:</span>
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="py-1.5 px-3 text-xs font-bold border border-slate-300 rounded-xl bg-slate-50 focus:outline-none"
              >
                {subjectsList.map((s) => (
                  <option key={s._id} value={s._id}>{s.name} (Lớp {s.grade})</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Create Lesson Form */}
            <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                  <PlusCircle className="w-5 h-5 text-purple-700" />
                  Thêm Bài Học Mới Vào Chương Trình
                </h3>
                <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200">
                  Lớp {selectedGrade}
                </span>
              </div>

              {lMsg && (
                <div className="p-3 bg-purple-50 border border-purple-200 text-purple-800 text-xs font-bold rounded-xl">
                  {lMsg}
                </div>
              )}

              <form onSubmit={handleCreateLesson} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-800 mb-1">Chương Học</label>
                    <select
                      value={selectedChapterId}
                      onChange={(e) => setSelectedChapterId(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-medium text-slate-800 outline-none"
                    >
                      {chaptersList.map((ch) => (
                        <option key={ch._id} value={ch._id}>{ch.title}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-800 mb-1">Tên Bài Học Mới</label>
                    <input
                      type="text"
                      required
                      value={lTitle}
                      onChange={(e) => setLTitle(e.target.value)}
                      placeholder="Ví dụ: Bài 2: Cực trị của hàm số..."
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-800 mb-1">Video YouTube Embed URL</label>
                    <input
                      type="text"
                      value={lVideoUrl}
                      onChange={(e) => setLVideoUrl(e.target.value)}
                      placeholder="https://www.youtube.com/embed/..."
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none font-medium"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-800 mb-1">Thời Lượng Video</label>
                    <input
                      type="text"
                      value={lVideoDuration}
                      onChange={(e) => setLVideoDuration(e.target.value)}
                      placeholder="15:30"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">Tóm Tắt Ngắn Bài Học</label>
                  <input
                    type="text"
                    value={lSummary}
                    onChange={(e) => setLSummary(e.target.value)}
                    placeholder="Tóm tắt ngắn gọn khái niệm cốt lõi..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">Từ Khóa (phân cách bằng dấu phẩy)</label>
                  <input
                    type="text"
                    value={lKeyConcepts}
                    onChange={(e) => setLKeyConcepts(e.target.value)}
                    placeholder="Đạo hàm, Hàm số, Cực trị"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">Nội Dung Lý Thuyết (Markdown & LaTeX)</label>
                  <textarea
                    rows={6}
                    value={lMarkdown}
                    onChange={(e) => setLMarkdown(e.target.value)}
                    placeholder="## 1. Lý thuyết bài học&#10;- Các khái niệm và công thức: $y = f(x)$..."
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 font-mono text-xs text-slate-800 outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!selectedSubjectId || !selectedChapterId}
                  className="w-full py-3 bg-purple-700 hover:bg-purple-800 disabled:opacity-50 text-white font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" /> Đăng Bài Học Mới
                </button>
              </form>
            </div>

            {/* Right Side: Chapter Creator & List */}
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                  <Plus className="w-4 h-4 text-purple-700" /> Thêm Chương Mới
                </h3>
                {cMsg && (
                  <p className="text-xs font-bold text-emerald-700 bg-emerald-50 p-2.5 rounded-lg border border-emerald-200">
                    {cMsg}
                  </p>
                )}
                <form onSubmit={handleCreateChapter} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Tên Chương Mới</label>
                    <input
                      type="text"
                      required
                      value={cTitle}
                      onChange={(e) => setCTitle(e.target.value)}
                      placeholder="Ví dụ: Chương 2: Tích Phân..."
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none font-medium"
                    />
                  </div>
                  <button type="submit" className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl">
                    Thêm Chương
                  </button>
                </form>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <h3 className="font-extrabold text-slate-900 text-sm">Chương & Bài Học Hiện Có</h3>
                {chaptersList.length > 0 ? (
                  <div className="space-y-4">
                    {chaptersList.map((ch) => (
                      <div key={ch._id} className="border border-slate-200 rounded-xl p-3 space-y-2">
                        <div className="flex items-center justify-between p-2 bg-purple-50 rounded-lg border border-purple-100">
                          <span className="text-xs font-bold text-purple-900">{ch.title}</span>
                          <button
                            onClick={() => handleDeleteChapter(ch._id, ch.title)}
                            className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                            title="Xóa chương này"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {ch.lessons && ch.lessons.length > 0 ? (
                          <div className="space-y-1.5 pl-2">
                            {ch.lessons.map((les: any) => (
                              <div key={les._id} className="flex items-center justify-between text-xs p-1.5 hover:bg-slate-50 rounded border border-transparent hover:border-slate-200 transition-all">
                                <a href={`/lessons/${les._id}`} className="font-semibold text-slate-800 hover:text-purple-700 hover:underline">
                                  {les.title}
                                </a>
                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] text-slate-400 font-mono">{les.videoDuration}</span>
                                  <button
                                    onClick={() => handleDeleteLesson(les._id, les.title)}
                                    className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                                    title="Xóa bài học"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[11px] text-slate-400 italic pl-2">Chưa có bài học trong chương này</p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 text-center py-4">Chưa có chương học nào</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: QUESTION BANK MANAGEMENT */}
      {activeTab === 'questions' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4 lg:col-span-1">
            <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-purple-700" />
              Tạo Câu Hỏi Mới
            </h3>
            {qMsg && (
              <p className="text-xs font-bold text-purple-800 bg-purple-50 p-3 rounded-xl border border-purple-200">
                {qMsg}
              </p>
            )}

            <form onSubmit={handleCreateQuestion} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-800 mb-1">Môn Học & Khối Lớp</label>
                <select
                  value={qSubjectId}
                  onChange={(e) => setQSubjectId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-medium text-slate-800 outline-none"
                >
                  {subjectsList.map((s) => (
                    <option key={s._id} value={s._id}>{s.name} (Lớp {s.grade})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">Gắn Với Bài Học (Quizziz Cụ Thể - Tùy Chọn)</label>
                <select
                  value={qLessonId}
                  onChange={(e) => setQLessonId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-medium text-slate-800 outline-none"
                >
                  <option value="">-- Dành cho toàn bộ Môn Học --</option>
                  {questionChapters.flatMap(ch => (ch.lessons || []).map((l: any) => (
                    <option key={l._id} value={l._id}>{ch.title} → {l.title}</option>
                  )))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">Độ Khó Câu Hỏi</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: 'easy', label: 'Dễ' },
                    { value: 'medium', label: 'Trung Bình' },
                    { value: 'hard', label: 'Khó' }
                  ].map((d) => (
                    <button
                      type="button"
                      key={d.value}
                      onClick={() => setQDifficulty(d.value as any)}
                      className={`py-1.5 text-xs font-bold rounded-lg border transition-colors ${
                        qDifficulty === d.value
                          ? 'bg-purple-700 text-white border-purple-700'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">Nội dung câu hỏi</label>
                <textarea
                  required
                  rows={2}
                  value={qContent}
                  onChange={(e) => setQContent(e.target.value)}
                  placeholder="Nhập nội dung câu hỏi trắc nghiệm..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-medium text-slate-800 outline-none"
                />
              </div>

              <div className="space-y-2">
                <input required value={qOptA} onChange={(e) => setQOptA(e.target.value)} placeholder="A. Đáp án A" className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-medium" />
                <input required value={qOptB} onChange={(e) => setQOptB(e.target.value)} placeholder="B. Đáp án B" className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-medium" />
                <input required value={qOptC} onChange={(e) => setQOptC(e.target.value)} placeholder="C. Đáp án C" className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-medium" />
                <input required value={qOptD} onChange={(e) => setQOptD(e.target.value)} placeholder="D. Đáp án D" className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-medium" />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">Đáp án chính xác</label>
                <select
                  value={qCorrect}
                  onChange={(e) => setQCorrect(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-medium text-slate-800"
                >
                  <option value={0}>A. Đáp án A</option>
                  <option value={1}>B. Đáp án B</option>
                  <option value={2}>C. Đáp án C</option>
                  <option value={3}>D. Đáp án D</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">Lời giải chi tiết</label>
                <textarea
                  rows={2}
                  value={qExplanation}
                  onChange={(e) => setQExplanation(e.target.value)}
                  placeholder="Giải thích từng bước cho học sinh..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-medium text-slate-800"
                />
              </div>

              <button type="submit" className="w-full py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-xl shadow-xs transition-all">
                Lưu Vào Ngân Hàng Câu Hỏi
              </button>
            </form>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4 lg:col-span-2">
            <h3 className="font-extrabold text-slate-900 text-base">Ngân Hàng Câu Hỏi ({questionsList.length} câu)</h3>
            <div className="overflow-x-auto max-h-[600px]">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-bold uppercase sticky top-0">
                    <th className="p-3">Câu Hỏi</th>
                    <th className="p-3">Môn Học</th>
                    <th className="p-3">Độ Khó</th>
                    <th className="p-3">Thao Tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  {questionsList.map((q: any) => (
                    <tr key={q._id} className="hover:bg-slate-50">
                      <td className="p-3 font-bold text-slate-900 max-w-xs truncate">{q.content}</td>
                      <td className="p-3">{q.subjectId?.name || 'Môn học'}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                          q.difficulty === 'easy'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : q.difficulty === 'hard'
                            ? 'bg-red-50 text-red-700 border border-red-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {q.difficulty || 'medium'}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleOpenEditModal(q)}
                            className="text-purple-700 hover:text-purple-900 font-bold flex items-center gap-1 bg-purple-50 px-2 py-1 rounded border border-purple-200"
                          >
                            <Edit className="w-3.5 h-3.5" /> Sửa
                          </button>
                          <button
                            onClick={() => handleDeleteQuestion(q._id)}
                            className="text-red-600 hover:text-red-800 font-bold flex items-center gap-1 bg-red-50 px-2 py-1 rounded border border-red-200"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* EDIT QUESTION MODAL */}
          {editingQuestion && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                    <Edit className="w-5 h-5 text-purple-700" /> Chỉnh Sửa Câu Hỏi Quizziz
                  </h3>
                  <button
                    onClick={() => setEditingQuestion(null)}
                    className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSaveQuestionEdit} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block font-bold text-slate-800 mb-1">Nội dung câu hỏi</label>
                    <textarea
                      required
                      rows={2}
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-medium text-slate-800 outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block font-bold text-slate-800">4 Lựa chọn đáp án</label>
                    <input required value={editOptA} onChange={(e) => setEditOptA(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-medium" />
                    <input required value={editOptB} onChange={(e) => setEditOptB(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-medium" />
                    <input required value={editOptC} onChange={(e) => setEditOptC(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-medium" />
                    <input required value={editOptD} onChange={(e) => setEditOptD(e.target.value)} className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-medium" />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-800 mb-1">Đáp án đúng</label>
                      <select
                        value={editCorrect}
                        onChange={(e) => setEditCorrect(Number(e.target.value))}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-medium"
                      >
                        <option value={0}>A</option>
                        <option value={1}>B</option>
                        <option value={2}>C</option>
                        <option value={3}>D</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-800 mb-1">Độ khó</label>
                      <select
                        value={editDifficulty}
                        onChange={(e) => setEditDifficulty(e.target.value as any)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-medium"
                      >
                        <option value="easy">Dễ</option>
                        <option value="medium">Trung bình</option>
                        <option value="hard">Khó</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-800 mb-1">Lời giải chi tiết</label>
                    <textarea
                      rows={2}
                      value={editExplanation}
                      onChange={(e) => setEditExplanation(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-medium text-slate-800"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setEditingQuestion(null)}
                      className="px-4 py-2 border border-slate-300 rounded-xl font-bold text-slate-700 hover:bg-slate-50"
                    >
                      Hủy Bỏ
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-xl shadow-xs"
                    >
                      Lưu Thay Đổi
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: AI QUESTION GENERATOR & TEACHER AUDIT QUEUE */}
      {activeTab === 'ai_pending' && (
        <div className="space-y-6">
          {/* AI Generator Request Box */}
          <div className="bg-gradient-to-r from-amber-500/10 via-purple-500/10 to-blue-500/10 border border-amber-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-amber-600" />
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">Yêu Cầu AI Tự Động Sinh Câu Hỏi Kiểm Duyệt</h3>
                <p className="text-xs text-slate-600">Giảng viên tạo danh sách câu hỏi đề xuất từ AI. Các câu hỏi sẽ ở hàng chờ để giảng viên kiểm duyệt trước khi đưa vào ngân hàng chính.</p>
              </div>
            </div>

            {aiGenMsg && (
              <p className="text-xs font-bold text-amber-800 bg-amber-50 p-3 rounded-xl border border-amber-200">
                {aiGenMsg}
              </p>
            )}

            <form onSubmit={handleTeacherGenerateAIQuestions} className="flex flex-wrap items-center gap-3 text-xs">
              <div className="flex-1 min-w-[200px]">
                <label className="block font-bold text-slate-700 mb-1">Môn Học</label>
                <select
                  value={aiGenSubjectId}
                  onChange={(e) => setAiGenSubjectId(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2 font-bold text-slate-800 outline-none"
                >
                  {subjectsList.map((s) => (
                    <option key={s._id} value={s._id}>{s.name} (Lớp {s.grade})</option>
                  ))}
                </select>
              </div>

              <div className="w-32">
                <label className="block font-bold text-slate-700 mb-1">Số lượng câu</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={aiGenCount}
                  onChange={(e) => setAiGenCount(Number(e.target.value))}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2 font-bold text-slate-800 outline-none"
                />
              </div>

              <div className="w-36">
                <label className="block font-bold text-slate-700 mb-1">Độ khó</label>
                <select
                  value={aiGenDifficulty}
                  onChange={(e) => setAiGenDifficulty(e.target.value as any)}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2 font-bold text-slate-800 outline-none"
                >
                  <option value="easy">Dễ</option>
                  <option value="medium">Trung Bình</option>
                  <option value="hard">Khó</option>
                </select>
              </div>

              <div className="self-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-extrabold rounded-xl shadow-xs transition-all flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" /> Sinh Câu Hỏi AI
                </button>
              </div>
            </form>
          </div>

          {/* Pending Audit List */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="font-extrabold text-slate-900 text-base">Hàng Chờ Kiểm Duyệt Câu Hỏi AI ({pendingAIQuestions.length} câu)</h3>

            {pendingAIQuestions.length > 0 ? (
              <div className="space-y-4">
                {pendingAIQuestions.map((q: any) => (
                  <div key={q._id} className="p-4 border border-amber-200 bg-amber-50/30 rounded-2xl space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded uppercase">
                          Môn: {q.subjectId?.name || 'Môn học'}
                        </span>
                        <h4 className="font-bold text-slate-900 text-sm mt-1">{q.content}</h4>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => handleApproveAIQuestion(q._id)}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" /> Duyệt & Thêm
                        </button>
                        <button
                          onClick={() => handleRejectAIQuestion(q._id)}
                          className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 text-xs font-bold rounded-xl flex items-center gap-1"
                        >
                          <X className="w-3.5 h-3.5" /> Loại Bỏ
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs font-medium text-slate-700 pl-2">
                      {q.options?.map((opt: string, idx: number) => (
                        <div key={idx} className={`p-2 rounded-lg border ${idx === q.correctOption ? 'bg-emerald-100/80 border-emerald-300 font-bold text-emerald-900' : 'bg-white border-slate-200'}`}>
                          {opt} {idx === q.correctOption && ' (Đáp án đúng)'}
                        </div>
                      ))}
                    </div>

                    <p className="text-xs text-slate-500 italic bg-white p-2.5 rounded-xl border border-slate-200">
                      <strong>Lời giải AI:</strong> {q.explanation}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 text-center py-8 italic">Không có câu hỏi AI nào đang chờ kiểm duyệt.</p>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: USER CONTENT REPORTS MODERATION */}
      {activeTab === 'reports' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
              <Flag className="w-5 h-5 text-rose-600" />
              Danh Sách Báo Cáo Nội Dung Từ Người Dùng
            </h3>

            <div className="flex items-center gap-2 text-xs font-bold">
              {['pending', 'resolved', 'dismissed'].map((st) => (
                <button
                  key={st}
                  onClick={() => setReportStatusFilter(st as any)}
                  className={`px-3 py-1 rounded-lg uppercase text-[10px] ${
                    reportStatusFilter === st ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {st === 'pending' ? 'Chưa Xử Lý' : st === 'resolved' ? 'Đã Giải Quyết' : 'Đã Bỏ Qua'}
                </button>
              ))}
            </div>
          </div>

          {reportsList.filter(r => r.status === reportStatusFilter).length > 0 ? (
            <div className="space-y-3">
              {reportsList.filter(r => r.status === reportStatusFilter).map((rep: any) => (
                <div key={rep._id} className="p-4 border border-slate-200 rounded-2xl space-y-2 bg-slate-50/50">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-purple-100 text-purple-800">
                        {rep.contentType}
                      </span>
                      <h4 className="font-bold text-slate-900 text-sm mt-1">{rep.title}</h4>
                      <p className="text-xs text-slate-600 mt-0.5">Nội dung báo cáo: "{rep.reason}"</p>
                    </div>

                    {rep.status === 'pending' && (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => handleUpdateReportStatus(rep._id, 'resolved')}
                          className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-bold rounded-xl hover:bg-emerald-700"
                        >
                          Đã Sửa / Xử Lý
                        </button>
                        <button
                          onClick={() => handleUpdateReportStatus(rep._id, 'dismissed')}
                          className="px-3 py-1.5 bg-slate-200 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-300"
                        >
                          Bỏ Qua
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-200/50">
                    <span>Người báo cáo: {rep.userId?.name || 'Học sinh'} ({rep.userId?.email})</span>
                    <span>{new Date(rep.createdAt).toLocaleDateString('vi-VN')}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 text-center py-8 italic">Không có báo cáo nào ở trạng thái này.</p>
          )}
        </div>
      )}

      {/* TAB 5: TEST CREATOR & AUTO GENERATOR (30 QUESTIONS) */}
      {activeTab === 'tests' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6 max-w-xl">
          <div className="space-y-1">
            <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
              <Wand2 className="w-5 h-5 text-purple-700" />
              Tự Động Tạo Đề Thi 30 Câu Hỏi (45 Phút)
            </h3>
            <p className="text-xs text-slate-500">Hệ thống tự động rút ngẫu nhiên 30 câu hỏi từ ngân hàng câu hỏi phân bổ Dễ / Trung Bình / Khó!</p>
          </div>

          {autoTestMsg && (
            <p className="text-xs font-bold text-purple-800 bg-purple-50 p-3 rounded-xl border border-purple-200">
              {autoTestMsg}
            </p>
          )}

          <form onSubmit={handleAutoGenerateTest} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-800 mb-1">Tên Đề Thi Mới</label>
              <input
                type="text"
                required
                value={autoTestTitle}
                onChange={(e) => setAutoTestTitle(e.target.value)}
                placeholder="Ví dụ: Đề Thi Thử 30 Câu Giữa Kỳ Toán 12..."
                className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none font-medium"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-800 mb-1">Môn Học</label>
                <select
                  value={autoTestSubjectId}
                  onChange={(e) => setAutoTestSubjectId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-medium"
                >
                  {subjectsList.map((s) => (
                    <option key={s._id} value={s._id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">Khối Lớp</label>
                <select
                  value={autoTestGrade}
                  onChange={(e) => { setAutoTestGrade(Number(e.target.value)); setSelectedGrade(Number(e.target.value)); }}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-medium"
                >
                  <option value={10}>Lớp 10</option>
                  <option value={11}>Lớp 11</option>
                  <option value={12}>Lớp 12</option>
                </select>
              </div>
            </div>

            <div className="p-3 bg-purple-50 rounded-xl border border-purple-200 text-purple-900 space-y-1">
              <p className="font-bold">Cấu trúc đề thi 30 câu tự động:</p>
              <ul className="list-disc list-inside text-[11px] space-y-0.5">
                <li>10 câu hỏi mức độ Dễ</li>
                <li>12 câu hỏi mức độ Trung bình</li>
                <li>8 câu hỏi mức độ Khó</li>
                <li>Thời gian làm bài: <strong>45 phút</strong></li>
              </ul>
            </div>

            <button
              type="submit"
              disabled={isGeneratingAutoTest}
              className="w-full py-3 bg-purple-700 hover:bg-purple-800 disabled:opacity-50 text-white font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-2"
            >
              <Wand2 className={`w-4 h-4 ${isGeneratingAutoTest ? 'animate-spin' : ''}`} />
              {isGeneratingAutoTest ? 'Đang Gọi Gemini AI Sinh 30 Câu Hỏi...' : 'Sinh Đề Thi 30 Câu Mới'}
            </button>
          </form>
        </div>
      )}

      {/* TAB 6: USER MANAGEMENT */}
      {activeTab === 'users' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-slate-100">
            <h3 className="font-extrabold text-slate-900 text-base">Quản Lý Danh Sách Học Sinh</h3>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Tìm theo tên hoặc email..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                />
              </div>

              <select
                value={userGradeFilter}
                onChange={(e) => setUserGradeFilter(e.target.value)}
                className="py-1.5 px-3 text-xs font-bold border border-slate-300 rounded-xl bg-slate-50 focus:outline-none"
              >
                <option value="">Tất cả Lớp</option>
                <option value="10">Lớp 10</option>
                <option value="11">Lớp 11</option>
                <option value="12">Lớp 12</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-bold uppercase">
                  <th className="p-3">Họ Tên</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Khối Lớp</th>
                  <th className="p-3">Vai Trò</th>
                  <th className="p-3">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {usersList.map((u: any) => (
                  <tr key={u._id} className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-slate-900">{u.name}</td>
                    <td className="p-3 text-slate-600">{u.email}</td>
                    <td className="p-3 font-bold">Lớp {u.grade}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded font-semibold border ${u.role === 'admin' ? 'bg-purple-50 text-purple-800 border-purple-200' : 'bg-blue-50 text-blue-800 border-blue-200'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => handleDeleteUser(u._id)}
                        disabled={u._id === user?.id}
                        className="text-red-600 hover:text-red-800 disabled:opacity-30 font-bold flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 7: STATS & TEACHER ANALYTICS */}
      {activeTab === 'stats' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 text-center shadow-xs">
              <Users className="w-5 h-5 text-blue-700 mx-auto mb-1" />
              <p className="text-xl font-black text-slate-900">{stats.totalStudents || 0}</p>
              <p className="text-[11px] text-slate-500 font-bold">Học Sinh</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 text-center shadow-xs">
              <BookOpen className="w-5 h-5 text-indigo-700 mx-auto mb-1" />
              <p className="text-xl font-black text-slate-900">{stats.totalSubjects || 0}</p>
              <p className="text-[11px] text-slate-500 font-bold">Môn Học</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 text-center shadow-xs">
              <Layers className="w-5 h-5 text-emerald-700 mx-auto mb-1" />
              <p className="text-xl font-black text-slate-900">{stats.totalLessons || 0}</p>
              <p className="text-[11px] text-slate-500 font-bold">Bài Học</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 text-center shadow-xs">
              <FileQuestion className="w-5 h-5 text-amber-700 mx-auto mb-1" />
              <p className="text-xl font-black text-slate-900">{stats.totalQuestions || 0}</p>
              <p className="text-[11px] text-slate-500 font-bold">Câu Hỏi</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 text-center shadow-xs">
              <GraduationCap className="w-5 h-5 text-purple-700 mx-auto mb-1" />
              <p className="text-xl font-black text-slate-900">{stats.totalTests || 0}</p>
              <p className="text-[11px] text-slate-500 font-bold">Đề Thi</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 text-center shadow-xs">
              <CheckCircle2 className="w-5 h-5 text-rose-700 mx-auto mb-1" />
              <p className="text-xl font-black text-slate-900">{stats.totalAttempts || 0}</p>
              <p className="text-[11px] text-slate-500 font-bold">Lượt Nộp Bài</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
