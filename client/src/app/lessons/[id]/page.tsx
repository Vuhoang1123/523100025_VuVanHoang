'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import MathMarkdown from '@/components/MathMarkdown';
import { getYouTubeEmbedUrl } from '@/lib/videoUtils';
import { BookOpen, CheckCircle, ArrowLeft, Bot, Sparkles, Key, Video, HelpCircle, Play, Check, X, RotateCcw, Award, Bookmark, Star, Send, ExternalLink, Trash2, Edit, Plus, Save, Flag, AlertTriangle } from 'lucide-react';
import AITutorWidget from '@/components/AITutorWidget';
import ProtectedRoute from '@/components/ProtectedRoute';

export default function LessonReaderPage() {
  return (
    <ProtectedRoute>
      <LessonContent />
    </ProtectedRoute>
  );
}

function LessonContent() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const id = params.id as string;

  const [lesson, setLesson] = useState<any>(null);
  const [quizQuestions, setQuizQuestions] = useState<any[]>([]);
  const [completed, setCompleted] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'video' | 'theory' | 'quiz'>('video');

  const handleDeleteLesson = async () => {
    if (!lesson) return;
    if (!confirm(`Bạn có chắc chắn muốn xóa bài giảng "${lesson.title}" khỏi hệ thống?`)) return;
    try {
      await api.delete(`/admin/lessons/${id}`);
      alert(`Đã xóa bài giảng "${lesson.title}" thành công!`);
      const sCode = lesson.subjectId?.code || 'math';
      const sGrade = lesson.subjectId?.grade || 10;
      router.push(`/subjects/${sCode}?grade=${sGrade}`);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Không thể xóa bài giảng');
    }
  };

  // Lesson Edit State for Teachers & Admins
  const [isEditingLesson, setIsEditingLesson] = useState<boolean>(false);
  const [editTitle, setEditTitle] = useState<string>('');
  const [editSummary, setEditSummary] = useState<string>('');
  const [editKeyConcepts, setEditKeyConcepts] = useState<string>('');
  const [editVideoUrl, setEditVideoUrl] = useState<string>('');
  const [editVideoDuration, setEditVideoDuration] = useState<string>('');
  const [editMarkdown, setEditMarkdown] = useState<string>('');
  const [editTab, setEditTab] = useState<'info' | 'markdown'>('info');
  const [editPreviewMode, setEditPreviewMode] = useState<boolean>(false);
  const [isSavingEdit, setIsSavingEdit] = useState<boolean>(false);
  const [editMsg, setEditMsg] = useState<{ text: string; isError: boolean } | null>(null);

  const handleOpenEditLesson = () => {
    if (!lesson) return;
    setEditTitle(lesson.title || '');
    setEditSummary(lesson.summary || '');
    setEditKeyConcepts(Array.isArray(lesson.keyConcepts) ? lesson.keyConcepts.join(', ') : '');
    setEditVideoUrl(lesson.videoUrl || '');
    setEditVideoDuration(lesson.videoDuration || '');
    setEditMarkdown(lesson.contentMarkdown || '');
    setEditTab('info');
    setEditPreviewMode(false);
    setEditMsg(null);
    setIsEditingLesson(true);
  };

  const handleSaveLessonEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lesson) return;
    setIsSavingEdit(true);
    setEditMsg(null);
    try {
      const conceptsArray = editKeyConcepts.split(',').map(s => s.trim()).filter(Boolean);
      const res = await api.put(`/admin/lessons/${lesson._id}`, {
        title: editTitle,
        summary: editSummary,
        keyConcepts: conceptsArray,
        videoUrl: editVideoUrl,
        videoDuration: editVideoDuration,
        contentMarkdown: editMarkdown
      });

      setLesson((prev: any) => ({
        ...prev,
        title: editTitle,
        summary: editSummary,
        keyConcepts: conceptsArray,
        videoUrl: editVideoUrl,
        videoDuration: editVideoDuration,
        contentMarkdown: editMarkdown
      }));

      setEditMsg({ text: 'Cập nhật bài giảng thành công!', isError: false });
      setTimeout(() => {
        setIsEditingLesson(false);
      }, 1000);
    } catch (err: any) {
      console.error('Update lesson error:', err);
      setEditMsg({ text: err.response?.data?.error || 'Có lỗi xảy ra khi cập nhật bài học', isError: true });
    } finally {
      setIsSavingEdit(false);
    }
  };

  // Question Edit & Add State for Teachers / Admins
  const [editingQuestion, setEditingQuestion] = useState<any>(null);
  const [editContent, setEditContent] = useState('');
  const [editOptA, setEditOptA] = useState('');
  const [editOptB, setEditOptB] = useState('');
  const [editOptC, setEditOptC] = useState('');
  const [editOptD, setEditOptD] = useState('');
  const [editCorrect, setEditCorrect] = useState(0);
  const [editExplanation, setEditExplanation] = useState('');

  const [isAddingQuestion, setIsAddingQuestion] = useState(false);
  const [newContent, setNewContent] = useState('');
  const [newOptA, setNewOptA] = useState('');
  const [newOptB, setNewOptB] = useState('');
  const [newOptC, setNewOptC] = useState('');
  const [newOptD, setNewOptD] = useState('');
  const [newCorrect, setNewCorrect] = useState(0);
  const [newExplanation, setNewExplanation] = useState('');

  const handleOpenEditQuestion = (q: any) => {
    setEditingQuestion(q);
    setEditContent(q.content || '');
    setEditOptA(q.options?.[0] || '');
    setEditOptB(q.options?.[1] || '');
    setEditOptC(q.options?.[2] || '');
    setEditOptD(q.options?.[3] || '');
    setEditCorrect(q.correctOption || 0);
    setEditExplanation(q.explanation || '');
  };

  const handleSaveQuestionEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQuestion) return;
    try {
      const res = await api.put(`/admin/questions/${editingQuestion._id}`, {
        content: editContent,
        options: [editOptA, editOptB, editOptC, editOptD],
        correctOption: Number(editCorrect),
        explanation: editExplanation
      });
      alert('Cập nhật câu hỏi thành công!');
      const updatedQ = res.data.question || {
        ...editingQuestion,
        content: editContent,
        options: [editOptA, editOptB, editOptC, editOptD],
        correctOption: Number(editCorrect),
        explanation: editExplanation
      };
      setQuizQuestions(prev => prev.map(q => q._id === editingQuestion._id ? updatedQ : q));
      setEditingQuestion(null);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Lỗi khi cập nhật câu hỏi');
    }
  };

  const handleDeleteQuestion = async (qId: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa câu hỏi trắc nghiệm này?')) return;
    try {
      await api.delete(`/admin/questions/${qId}`);
      alert('Đã xóa câu hỏi!');
      setQuizQuestions(prev => prev.filter(q => q._id !== qId));
    } catch (err: any) {
      alert(err.response?.data?.error || 'Lỗi khi xóa câu hỏi');
    }
  };

  const handleCreateNewQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/questions', {
        subjectId: lesson.subjectId?._id || lesson.subjectId,
        chapterId: lesson.chapterId?._id || lesson.chapterId,
        lessonId: lesson._id,
        content: newContent,
        options: [newOptA, newOptB, newOptC, newOptD],
        correctOption: Number(newCorrect),
        explanation: newExplanation
      });
      alert('Thêm câu hỏi mới thành công!');
      setQuizQuestions(prev => [...prev, res.data.question]);
      setIsAddingQuestion(false);
      setNewContent('');
      setNewOptA('');
      setNewOptB('');
      setNewOptC('');
      setNewOptD('');
      setNewExplanation('');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Lỗi khi tạo câu hỏi mới');
    }
  };

  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);

  // Bookmark State
  const [isBookmarked, setIsBookmarked] = useState<boolean>(false);

  // Rating State
  const [userRating, setUserRating] = useState<number>(5);
  const [ratingComment, setRatingComment] = useState<string>('');
  const [ratingMsg, setRatingMsg] = useState<string>('');
  const [ratingIsError, setRatingIsError] = useState<boolean>(false);
  const [isSubmittingRating, setIsSubmittingRating] = useState<boolean>(false);

  const handleSubmitRating = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingRating(true);
    setRatingMsg('');
    setRatingIsError(false);
    try {
      const res = await api.post(`/subjects/lessons/${id}/rate`, {
        rating: userRating,
        comment: ratingComment
      });
      setRatingMsg(res.data.message || 'Cảm ơn bạn đã gửi đánh giá!');
      setRatingIsError(false);
      setRatingComment('');
      setLesson((prev: any) => ({
        ...prev,
        averageRating: res.data.averageRating,
        ratingCount: res.data.ratingCount,
        ratings: res.data.ratings
      }));
    } catch (err: any) {
      setRatingIsError(true);
      setRatingMsg(err.response?.data?.error || 'Không thể gửi đánh giá');
    } finally {
      setIsSubmittingRating(false);
    }
  };

  // Lesson Content Report Modal State
  const [showReportModal, setShowReportModal] = useState<boolean>(false);
  const [reportCategory, setReportCategory] = useState<string>('Sai sót công thức / kiến thức chuyên môn');
  const [reportLocation, setReportLocation] = useState<string>('');
  const [reportReason, setReportReason] = useState<string>('');
  const [isSubmittingReport, setIsSubmittingReport] = useState<boolean>(false);
  const [reportSuccessMsg, setReportSuccessMsg] = useState<string>('');
  const [reportErrorMsg, setReportErrorMsg] = useState<string>('');

  const handleOpenReport = (prefilledLocation?: string) => {
    if (prefilledLocation) setReportLocation(prefilledLocation);
    setReportSuccessMsg('');
    setReportErrorMsg('');
    setShowReportModal(true);
  };

  const handleSubmitLessonReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportReason.trim()) {
      setReportErrorMsg('Vui lòng mô tả chi tiết nội dung sai sót cần báo cáo');
      return;
    }

    setIsSubmittingReport(true);
    setReportErrorMsg('');
    setReportSuccessMsg('');

    try {
      const fullReason = `[Loại lỗi]: ${reportCategory}\n${
        reportLocation.trim() ? `[Vị trí phát hiện]: ${reportLocation.trim()}\n` : ''
      }[Chi tiết]: ${reportReason.trim()}`;

      await api.post('/reports', {
        contentType: 'lesson',
        targetId: lesson._id,
        title: `Báo cáo bài học: ${lesson.title}`,
        reason: fullReason
      });

      setReportSuccessMsg('Cảm ơn bạn đã gửi báo cáo! Ban Quản Trị & Giảng viên sẽ kiểm tra và cập nhật bài học sớm nhất.');
      setReportReason('');
      setReportLocation('');
      setTimeout(() => {
        setShowReportModal(false);
        setReportSuccessMsg('');
      }, 3000);
    } catch (err: any) {
      console.error('Submit lesson report error:', err);
      setReportErrorMsg(err.response?.data?.error || 'Có lỗi xảy ra khi gửi báo cáo. Vui lòng thử lại sau.');
    } finally {
      setIsSubmittingReport(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    setLoading(true);
    setErrorMsg('');
    setLesson(null);
    setQuizQuestions([]);
    setCompleted(false);
    setIsBookmarked(false);
    setUserAnswers({});
    setQuizSubmitted(false);
    setScore(0);
    setIsEditingLesson(false);
    setEditingQuestion(null);
    setIsAddingQuestion(false);
    setShowReportModal(false);
    setRatingMsg('');
    const fetchLesson = async () => {
      try {
        const res = await api.get(`/subjects/lessons/${id}`, options);
        if (controller.signal.aborted) return;
        setLesson(res.data.lesson);
        setQuizQuestions(res.data.quizQuestions || []);

        // Check if bookmarked
        try {
          const bRes = await api.get('/users/bookmarks', options);
          if (controller.signal.aborted) return;
          const bList = bRes.data.bookmarks || [];
          setIsBookmarked(bList.some((b: any) => b._id === id || b === id));
        } catch (e) {
          // ignore error if not logged in
        }

        // Check if already completed
        try {
          const pRes = await api.get('/progress', options);
          if (controller.signal.aborted) return;
          const completedIds = pRes.data.completedLessonIds || [];
          if (completedIds.includes(id)) {
            setCompleted(true);
          }
        } catch (e) {
          // ignore error if not logged in
        }
      } catch (err: any) {
        if (controller.signal.aborted) return;
        console.error('Failed to fetch lesson:', err);
        setErrorMsg(err.response?.data?.error || 'Không tìm thấy nội dung bài học');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    if (id) fetchLesson();
    return () => controller.abort();
  }, [id, user?.id]);

  const handleToggleBookmark = async () => {
    if (!lesson) return;
    try {
      const res = await api.post(`/users/bookmarks/${lesson._id}`);
      setIsBookmarked(res.data.isBookmarked);
    } catch (err) {
      console.error('Toggle bookmark error:', err);
    }
  };

  const handleMarkComplete = async () => {
    if (!lesson) return;
    try {
      await api.post('/progress/complete-lesson', {
        lessonId: lesson._id,
        subjectId: lesson.subjectId?._id || lesson.subjectId
      });
      setCompleted(true);
    } catch (err) {
      console.error('Failed to mark lesson complete:', err);
    }
  };

  const handleSelectOption = (questionIndex: number, optionIndex: number) => {
    if (quizSubmitted) return;
    setUserAnswers(prev => ({ ...prev, [questionIndex]: optionIndex }));
  };

  const handleSubmitQuiz = () => {
    if (quizQuestions.length === 0) return;
    let correctCount = 0;
    quizQuestions.forEach((q, idx) => {
      if (userAnswers[idx] === q.correctOption) {
        correctCount += 1;
      }
    });
    setScore(correctCount);
    setQuizSubmitted(true);
  };

  const handleResetQuiz = () => {
    setUserAnswers({});
    setQuizSubmitted(false);
    setScore(0);
  };

  if (loading) {
    return <div className="max-w-5xl mx-auto p-12 text-center text-slate-500 font-semibold">Đang tải nội dung bài học...</div>;
  }

  if (errorMsg || !lesson) {
    return (
      <div className="max-w-5xl mx-auto p-12 text-center space-y-4">
        <p className="text-red-600 font-bold">{errorMsg || 'Không tìm thấy nội dung bài học'}</p>
        <Link href="/subjects" className="text-xs font-bold text-blue-700 hover:underline">
          ← Quay lại danh sách môn học
        </Link>
      </div>
    );
  }

  const subjectName = lesson.subjectId?.name || 'Môn Học';
  const subjectGrade = lesson.subjectId?.grade || 10;
  const subjectCode = lesson.subjectId?.code || 'math';
  const chapterTitle = lesson.chapterId?.title || 'Chương học';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Back Link */}
      <Link href={`/subjects/${subjectCode}?grade=${subjectGrade}`} className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-blue-700">
        <ArrowLeft className="w-4 h-4" /> Quay lại {subjectName} Lớp {subjectGrade}
      </Link>

      {/* Teacher / Admin Management Notice & Action Bar */}
      {user && (user.role === 'admin' || user.role === 'teacher') && (
        <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-purple-950 text-white p-4 sm:p-5 rounded-2xl shadow-lg border border-purple-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-purple-200 shrink-0">
              <Sparkles className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-sm text-white">Chế Độ Quản Lý Bài Học</span>
                <span className="bg-amber-400 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                  {user.role === 'admin' ? 'Quản Trị Viên' : 'Giảng Viên'}
                </span>
              </div>
              <p className="text-xs text-purple-200/90 mt-0.5">
                Bạn có toàn quyền chỉnh sửa tiêu đề, video YouTube, tóm tắt, từ khóa và nội dung lý thuyết toán/lý/hóa LaTeX.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 shrink-0 w-full sm:w-auto">
            <button
              onClick={handleOpenEditLesson}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 hover:scale-105 active:scale-95"
            >
              <Edit className="w-4 h-4" /> Sửa Bài Giảng Này
            </button>
            <button
              onClick={handleDeleteLesson}
              className="px-3 py-2.5 bg-red-600/80 hover:bg-red-600 text-white font-bold text-xs rounded-xl transition-all flex items-center gap-1.5"
              title="Xóa bài học"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Lesson Banner */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase px-2.5 py-0.5 rounded bg-blue-100 text-blue-900 border border-blue-200">
              {subjectName} Lớp {subjectGrade}
            </span>
            <span className="text-xs text-slate-600 font-semibold">{chapterTitle}</span>
            {lesson.averageRating > 0 && (
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-300 flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                {lesson.averageRating.toFixed(1)} ({lesson.ratingCount || 0})
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleOpenReport()}
              className="px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all bg-white text-slate-700 border border-slate-300 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300 shadow-2xs group"
              title="Báo cáo sai sót nội dung bài học"
            >
              <Flag className="w-4 h-4 text-slate-400 group-hover:text-rose-600 transition-colors" />
              <span>Báo Cáo</span>
            </button>

            <button
              onClick={handleToggleBookmark}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all border ${
                isBookmarked
                  ? 'bg-amber-50 text-amber-800 border-amber-300'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-amber-500 text-amber-500' : 'text-slate-400'}`} />
              {isBookmarked ? 'Đã Lưu' : 'Lưu Bài'}
            </button>

            <button
              onClick={handleMarkComplete}
              disabled={completed}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                completed
                  ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                  : 'bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs'
              }`}
            >
              <CheckCircle className="w-4 h-4" />
              {completed ? 'Đã Hoàn Thành' : 'Đánh Dấu Hoàn Thành'}
            </button>

            {(user?.role === 'admin' || user?.role === 'teacher') && (
              <button
                onClick={handleOpenEditLesson}
                className="px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all bg-purple-700 hover:bg-purple-800 text-white shadow-xs"
                title="Chỉnh sửa nội dung bài giảng này"
              >
                <Edit className="w-4 h-4 text-purple-200" />
                <span>Sửa Bài Giảng</span>
              </button>
            )}

            {(user?.role === 'admin' || user?.role === 'teacher') && (
              <button
                onClick={handleDeleteLesson}
                className="px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all bg-red-50 hover:bg-red-100 text-red-700 border border-red-200"
                title="Xóa bài giảng này khỏi CSDL"
              >
                <Trash2 className="w-4 h-4 text-red-600" />
                Xóa Bài Giảng
              </button>
            )}
          </div>
        </div>

        <h1 className="text-2xl font-extrabold text-slate-900">{lesson.title}</h1>
        {lesson.summary && (
          <p className="text-xs sm:text-sm text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-200 font-medium">
            📖 <strong>Tóm tắt:</strong> {lesson.summary}
          </p>
        )}

        {/* Key Concepts */}
        {lesson.keyConcepts && lesson.keyConcepts.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-bold text-slate-600 flex items-center gap-1">
              <Key className="w-3.5 h-3.5 text-amber-600" /> Từ khóa:
            </span>
            {lesson.keyConcepts.map((concept: string, idx: number) => (
              <span key={idx} className="text-[11px] bg-slate-100 text-slate-800 font-semibold px-2 py-0.5 rounded border border-slate-200">
                #{concept}
              </span>
            ))}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 pt-2 border-t border-slate-100 text-xs font-bold">
          <button
            onClick={() => setActiveTab('video')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg transition-all ${
              activeTab === 'video'
                ? 'bg-blue-700 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Video className="w-4 h-4" /> Video Bài Giảng
          </button>

          <button
            onClick={() => setActiveTab('theory')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg transition-all ${
              activeTab === 'theory'
                ? 'bg-blue-700 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <BookOpen className="w-4 h-4" /> Lý Thuyết
          </button>

          <button
            onClick={() => setActiveTab('quiz')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg transition-all ${
              activeTab === 'quiz'
                ? 'bg-purple-700 text-white shadow-xs'
                : 'bg-purple-50 text-purple-800 hover:bg-purple-100 border border-purple-200'
            }`}
          >
            <HelpCircle className="w-4 h-4 text-purple-300" /> Luyện Tập Quizziz ({quizQuestions.length} câu)
          </button>
        </div>
      </div>

      {/* TAB 1: VIDEO BÀI GIẢNG */}
      {activeTab === 'video' && (() => {
        const { embedUrl, originalUrl } = getYouTubeEmbedUrl(lesson.videoUrl);
        return (
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Video className="w-5 h-5 text-blue-700" /> Video Giảng Bài Trực Quan
              </h3>
              <div className="flex items-center gap-3">
                {lesson.videoDuration && (
                  <span className="text-xs text-slate-500 font-medium">Thời lượng: {lesson.videoDuration}</span>
                )}
                {user && (user.role === 'admin' || user.role === 'teacher') && (
                  <button
                    onClick={handleOpenEditLesson}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold rounded-lg transition-colors shadow-xs"
                    title="Chỉnh sửa video bài giảng này"
                  >
                    <Edit className="w-3.5 h-3.5" /> Sửa Video
                  </button>
                )}
                <button
                  onClick={() => handleOpenReport('Video bài giảng (lỗi phát hoặc sai thời lượng)')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-700 border border-slate-300 hover:border-rose-300 text-xs font-bold rounded-lg transition-colors shadow-2xs"
                  title="Báo cáo lỗi video bài giảng"
                >
                  <Flag className="w-3.5 h-3.5 text-slate-400 group-hover:text-rose-600" /> Báo lỗi video
                </button>
                <a
                  href={originalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition-colors shadow-xs"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Xem trên YouTube
                </a>
              </div>
            </div>

            <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-900 shadow-md border border-slate-800 relative">
              <iframe
                className="w-full h-full border-0"
                src={embedUrl}
                title={lesson.title || 'Video Bài Giảng'}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>

            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 text-xs text-blue-900 flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Play className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Mẹo xem video & xử lý khi bị chặn kết nối:</p>
                  <p className="mt-0.5 text-slate-700">
                    Nếu trình duyệt hoặc tiện ích chặn quảng cáo hiển thị lỗi <em>"youtube.com từ chối kết nối"</em>, bạn chỉ cần nhấn vào nút <strong className="text-red-700">Xem trên YouTube ↗</strong> ở góc trên bên phải để xem trực tiếp nhé!
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* TAB 2: LÝ THUYẾT MARKDOWN READER */}
      {activeTab === 'theory' && (
        <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-xs space-y-6">
          {user && (user.role === 'admin' || user.role === 'teacher') && (
            <div className="flex items-center justify-between p-3 bg-purple-50 rounded-xl border border-purple-200">
              <span className="text-xs font-bold text-purple-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-purple-600" />
                Biên soạn lý thuyết (hỗ trợ công thức toán học LaTeX, định dạng Markdown)
              </span>
              <button
                onClick={handleOpenEditLesson}
                className="px-3.5 py-1.5 bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs rounded-lg transition-all flex items-center gap-1.5 shadow-xs"
              >
                <Edit className="w-3.5 h-3.5" /> Sửa Lý Thuyết Bài Này
              </button>
            </div>
          )}
          <MathMarkdown content={lesson.contentMarkdown} />

          {/* Theory Feedback & Report Bar */}
          <div className="mt-8 pt-4 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs bg-slate-50/80 p-4 rounded-xl border border-slate-200">
            <div className="flex items-center gap-2.5 text-slate-700">
              <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-slate-900">Phát hiện sai sót trong bài giảng?</p>
                <p className="text-[11px] text-slate-500">Nếu thấy công thức sai, lỗi chính tả hoặc câu chữ khó hiểu, hãy báo cho ban biên tập nhé.</p>
              </div>
            </div>
            <button
              onClick={() => handleOpenReport('Phần Lý thuyết bài giảng')}
              className="px-4 py-2 bg-white hover:bg-rose-50 text-rose-700 border border-rose-300 rounded-lg font-bold flex items-center gap-1.5 shrink-0 transition-colors shadow-2xs"
            >
              <Flag className="w-3.5 h-3.5" /> Báo Cáo Nội Dung
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: LUYỆN TẬP QUIZZIZ */}
      {activeTab === 'quiz' && (
        <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-purple-700" />
                Bộ Trắc Nghiệm Quizziz Củng Cố Kiến Thức
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Chọn đáp án đúng cho từng câu hỏi bên dưới để nhận phản hồi ngay tức thì!</p>
            </div>

            <div className="flex items-center gap-2">
              {(user?.role === 'admin' || user?.role === 'teacher') && (
                <button
                  onClick={() => setIsAddingQuestion(true)}
                  className="px-3.5 py-1.5 bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors shadow-xs"
                >
                  <Plus className="w-4 h-4" /> Thêm Câu Hỏi Quizziz
                </button>
              )}

              {quizSubmitted && (
                <button
                  onClick={handleResetQuiz}
                  className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors border border-slate-300"
                >
                  <RotateCcw className="w-4 h-4" /> Làm Lại Bài
                </button>
              )}
            </div>
          </div>

          {/* Quiz Questions List */}
          {quizQuestions.length > 0 ? (
            <div className="space-y-6">
              {quizQuestions.map((q: any, qIdx: number) => {
                const selectedOpt = userAnswers[qIdx];
                const isCorrect = selectedOpt === q.correctOption;

                return (
                  <div
                    key={q._id || qIdx}
                    className={`p-5 rounded-xl border transition-all ${
                      quizSubmitted
                        ? isCorrect
                          ? 'bg-emerald-50/60 border-emerald-300'
                          : 'bg-red-50/60 border-red-300'
                        : 'bg-slate-50/50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold bg-purple-100 text-purple-900 px-2.5 py-1 rounded border border-purple-200">
                          Câu {qIdx + 1}
                        </span>
                        {(user?.role === 'admin' || user?.role === 'teacher') && (
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => handleOpenEditQuestion(q)}
                              className="text-[11px] font-bold text-purple-700 hover:bg-purple-100 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded flex items-center gap-1 transition-colors"
                              title="Chỉnh sửa câu hỏi này"
                            >
                              <Edit className="w-3 h-3" /> Sửa
                            </button>
                            <button
                              onClick={() => handleDeleteQuestion(q._id)}
                              className="text-[11px] font-bold text-red-700 hover:bg-red-100 bg-red-50 border border-red-200 px-2 py-0.5 rounded flex items-center gap-1 transition-colors"
                              title="Xóa câu hỏi này"
                            >
                              <Trash2 className="w-3 h-3" /> Xóa
                            </button>
                          </div>
                        )}
                      </div>
                      {quizSubmitted && (
                        <span className={`text-xs font-bold flex items-center gap-1 ${isCorrect ? 'text-emerald-700' : 'text-red-700'}`}>
                          {isCorrect ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                          {isCorrect ? 'Chính xác!' : 'Chưa đúng'}
                        </span>
                      )}
                    </div>

                    <p className="text-sm font-bold text-slate-900 mb-4">{q.content}</p>

                    {/* Options Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {q.options.map((opt: string, optIdx: number) => {
                        const isSelected = selectedOpt === optIdx;
                        const isThisCorrect = q.correctOption === optIdx;

                        let btnStyle = 'bg-white border-slate-200 text-slate-800 hover:border-blue-400 hover:bg-blue-50/40';

                        if (quizSubmitted) {
                          if (isThisCorrect) {
                            btnStyle = 'bg-emerald-600 text-white font-bold border-emerald-600';
                          } else if (isSelected && !isThisCorrect) {
                            btnStyle = 'bg-red-600 text-white font-bold border-red-600';
                          } else {
                            btnStyle = 'bg-slate-100 text-slate-400 border-slate-200 opacity-60';
                          }
                        } else if (isSelected) {
                          btnStyle = 'bg-purple-700 text-white font-bold border-purple-700 shadow-xs';
                        }

                        return (
                          <button
                            key={optIdx}
                            onClick={() => handleSelectOption(qIdx, optIdx)}
                            disabled={quizSubmitted}
                            className={`p-3 rounded-lg text-xs text-left border transition-all flex items-center justify-between ${btnStyle}`}
                          >
                            <span>{opt}</span>
                            {isSelected && !quizSubmitted && <Check className="w-4 h-4" />}
                          </button>
                        );
                      })}
                    </div>

                    {/* Explanation Box */}
                    {quizSubmitted && (
                      <div className="mt-4 pt-3 border-t border-slate-200/80 text-xs text-slate-700 space-y-1">
                        <p className="font-bold text-slate-900 flex items-center gap-1">
                          💡 <strong>Lời giải chi tiết:</strong>
                        </p>
                        <p className="bg-white p-3 rounded-lg border border-slate-200 font-medium leading-relaxed">
                          {q.explanation}
                        </p>
                      </div>
                    )}

                    {/* Report Question Button */}
                    <div className="mt-3 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleOpenReport(`Câu hỏi trắc nghiệm số ${qIdx + 1}: "${q.content?.slice(0, 60)}..."`)}
                        className="text-[11px] text-slate-400 hover:text-rose-600 inline-flex items-center gap-1 font-semibold transition-colors"
                      >
                        <Flag className="w-3 h-3" /> Báo lỗi câu hỏi này
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Submit Quiz Action */}
              {!quizSubmitted ? (
                <button
                  onClick={handleSubmitQuiz}
                  disabled={Object.keys(userAnswers).length === 0}
                  className="w-full py-3 bg-purple-700 hover:bg-purple-800 disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-xs transition-all flex items-center justify-center gap-2"
                >
                  <Award className="w-5 h-5" /> Chấm Điểm Bài Tập Quizziz
                </button>
              ) : (
                <div className="bg-gradient-to-r from-purple-900 to-indigo-900 text-white p-6 rounded-xl space-y-3 text-center shadow-md">
                  <h4 className="text-xl font-extrabold flex items-center justify-center gap-2">
                    <Award className="w-6 h-6 text-amber-400" /> Kết Quả Quizziz: {score} / {quizQuestions.length} Câu Đúng
                  </h4>
                  <p className="text-xs text-purple-200 max-w-md mx-auto">
                    {score === quizQuestions.length
                      ? 'Xuất sắc! Bạn đã trả lời đúng tất cả các câu hỏi trắc nghiệm của bài học này!'
                      : 'Bạn đã hoàn thành bài tập! Nếu có câu sai, hãy xem lại lời giải hoặc hỏi AI Tutor ở góc màn hình nhé.'}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-500 text-center py-8">Chưa có câu hỏi trắc nghiệm cho bài học này.</p>
          )}
        </div>
      )}

      {/* Student Ratings & Reviews Section */}
      <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
              Đánh Giá & Nhận Xét Bài Giảng
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Chia sẻ ý kiến của bạn để thầy cô & các bạn học sinh cùng nâng cao chất lượng bài học</p>
          </div>

          <div className="flex items-center gap-3 bg-amber-50 px-4 py-2 rounded-xl border border-amber-200">
            <span className="text-2xl font-black text-amber-900">{lesson.averageRating?.toFixed(1) || '0.0'}</span>
            <div>
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${
                      star <= Math.round(lesson.averageRating || 0)
                        ? 'fill-amber-400 text-amber-500'
                        : 'text-slate-300'
                    }`}
                  />
                ))}
              </div>
              <p className="text-[11px] text-amber-800 font-bold">{lesson.ratingCount || 0} đánh giá từ học sinh</p>
            </div>
          </div>
        </div>

        {/* Rating Form */}
        <form onSubmit={handleSubmitRating} className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-800">Đánh giá của bạn về bài học này:</span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setUserRating(star)}
                  className="p-1 hover:scale-110 transition-transform"
                >
                  <Star
                    className={`w-6 h-6 ${
                      star <= userRating
                        ? 'fill-amber-400 text-amber-500'
                        : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
              <span className="text-xs font-bold text-amber-800 ml-1">({userRating} sao)</span>
            </div>
          </div>

          <textarea
            rows={2}
            value={ratingComment}
            onChange={(e) => setRatingComment(e.target.value)}
            placeholder="Viết nhận xét của bạn về bài giảng, thầy cô hoặc kiến thức trong bài (tùy chọn)..."
            className="w-full text-xs p-3 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500/20 outline-none font-medium"
          />

          {ratingMsg && (
            <p className={`text-xs font-bold p-2.5 rounded-lg border ${
              ratingIsError
                ? 'text-red-700 bg-red-50 border-red-200'
                : 'text-emerald-700 bg-emerald-50 border-emerald-200'
            }`}>
              {ratingMsg}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmittingRating}
              className="px-4 py-2 bg-purple-700 hover:bg-purple-800 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" /> Gửi Đánh Giá Bài Học
            </button>
          </div>
        </form>

        {/* Reviews List */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide">
            Cảm Nhận Từ Học Sinh ({lesson.ratings?.length || 0})
          </h4>

          {lesson.ratings && lesson.ratings.length > 0 ? (
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {lesson.ratings.map((r: any, idx: number) => (
                <div key={idx} className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-200 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 flex items-center gap-1.5">
                      <div className="w-6 h-6 rounded-full bg-purple-100 text-purple-800 font-bold flex items-center justify-center text-[10px]">
                        {r.userName ? r.userName.charAt(0).toUpperCase() : 'U'}
                      </div>
                      {r.userName || 'Học sinh'}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((st) => (
                        <Star
                          key={st}
                          className={`w-3.5 h-3.5 ${
                            st <= r.rating ? 'fill-amber-400 text-amber-500' : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  {r.comment ? (
                    <p className="text-slate-700 font-medium pl-7">{r.comment}</p>
                  ) : (
                    <p className="text-slate-400 italic text-[11px] pl-7">Đã chấm {r.rating} sao cho bài học này</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic text-center py-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              Chưa có nhận xét nào. Hãy là người đầu tiên đánh giá bài học này!
            </p>
          )}
        </div>
      </div>

      {/* Embedded AI Callout */}
      <div className="bg-slate-900 text-white p-5 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="text-base font-bold flex items-center justify-center sm:justify-start gap-2">
            <Bot className="w-5 h-5 text-blue-400" /> Có Thắc Mắc Về Bài Học Này?
          </h3>
          <p className="text-xs text-slate-300">
            StudyAI Tutor tự động nạp bài học này để giải đáp công thức & hướng dẫn làm bài tập cho em!
          </p>
        </div>
        <span className="text-xs font-bold text-blue-300 bg-blue-950 px-3 py-1.5 rounded-lg border border-blue-800">
          👉 Bấm "Hỏi AI Tutor" ở góc màn hình!
        </span>
      </div>

      {/* EDIT QUESTION MODAL */}
      {editingQuestion && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                <Edit className="w-4 h-4 text-purple-700" /> Chỉnh Sửa Câu Hỏi Quizziz
              </h3>
              <button onClick={() => setEditingQuestion(null)} className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveQuestionEdit} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-800 mb-1">Nội dung câu hỏi</label>
                <textarea
                  required
                  rows={3}
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-medium text-slate-800 outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="block font-bold text-slate-800">Các đáp án lựa chọn:</label>
                <input required value={editOptA} onChange={(e) => setEditOptA(e.target.value)} placeholder="A. Đáp án A" className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-medium" />
                <input required value={editOptB} onChange={(e) => setEditOptB(e.target.value)} placeholder="B. Đáp án B" className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-medium" />
                <input required value={editOptC} onChange={(e) => setEditOptC(e.target.value)} placeholder="C. Đáp án C" className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-medium" />
                <input required value={editOptD} onChange={(e) => setEditOptD(e.target.value)} placeholder="D. Đáp án D" className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-medium" />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">Đáp án đúng</label>
                <select
                  value={editCorrect}
                  onChange={(e) => setEditCorrect(Number(e.target.value))}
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
                  rows={3}
                  value={editExplanation}
                  onChange={(e) => setEditExplanation(e.target.value)}
                  placeholder="Hướng dẫn giải chi tiết cho học sinh..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-medium text-slate-800"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => setEditingQuestion(null)} className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200">
                  Hủy
                </button>
                <button type="submit" className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-xl shadow-xs flex items-center gap-1.5">
                  <Save className="w-4 h-4" /> Lưu Cập Nhật
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD QUESTION MODAL */}
      {isAddingQuestion && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                <Plus className="w-4 h-4 text-purple-700" /> Thêm Câu Hỏi Quizziz Mới
              </h3>
              <button onClick={() => setIsAddingQuestion(false)} className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateNewQuestion} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-800 mb-1">Nội dung câu hỏi</label>
                <textarea
                  required
                  rows={3}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Nhập nội dung câu hỏi..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-medium text-slate-800 outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="block font-bold text-slate-800">Các đáp án lựa chọn:</label>
                <input required value={newOptA} onChange={(e) => setNewOptA(e.target.value)} placeholder="A. Đáp án A" className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-medium" />
                <input required value={newOptB} onChange={(e) => setNewOptB(e.target.value)} placeholder="B. Đáp án B" className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-medium" />
                <input required value={newOptC} onChange={(e) => setNewOptC(e.target.value)} placeholder="C. Đáp án C" className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-medium" />
                <input required value={newOptD} onChange={(e) => setNewOptD(e.target.value)} placeholder="D. Đáp án D" className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-medium" />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">Đáp án đúng</label>
                <select
                  value={newCorrect}
                  onChange={(e) => setNewCorrect(Number(e.target.value))}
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
                  rows={3}
                  value={newExplanation}
                  onChange={(e) => setNewExplanation(e.target.value)}
                  placeholder="Hướng dẫn giải chi tiết cho học sinh..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-medium text-slate-800"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => setIsAddingQuestion(false)} className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200">
                  Hủy
                </button>
                <button type="submit" className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-xl shadow-xs flex items-center gap-1.5">
                  <Save className="w-4 h-4" /> Thêm Vào Bài Học
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 🚩 BÁO CÁO LỖI NỘI DUNG BÀI HỌC MODAL */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold border border-rose-200">
                  <Flag className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">Báo Cáo Lỗi Nội Dung Bài Học</h3>
                  <p className="text-xs text-slate-500 font-medium truncate max-w-[280px] sm:max-w-sm">
                    {lesson.title} ({subjectName} Lớp {subjectGrade})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmitLessonReport} className="p-5 space-y-4 overflow-y-auto">
              
              {/* Alert Feedback */}
              {reportErrorMsg && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-bold rounded-xl flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{reportErrorMsg}</span>
                </div>
              )}

              {reportSuccessMsg && (
                <div className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold rounded-xl flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>{reportSuccessMsg}</span>
                </div>
              )}

              {!reportSuccessMsg && (
                <>
                  {/* Category Selector */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-800">Loại lỗi phát hiện:</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {[
                        'Sai sót công thức / kiến thức chuyên môn',
                        'Lỗi chính tả / câu chữ khó hiểu',
                        'Video bài giảng bị lỗi / không xem được',
                        'Câu hỏi trắc nghiệm sai đáp án',
                        'Khác (mô tả bên dưới)'
                      ].map((cat) => (
                        <button
                          type="button"
                          key={cat}
                          onClick={() => setReportCategory(cat)}
                          className={`p-2.5 rounded-xl border text-left text-xs font-bold transition-all ${
                            reportCategory === cat
                              ? 'bg-rose-50 border-rose-400 text-rose-800 shadow-2xs'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Location in Lesson */}
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Vị trí phát hiện (Tùy chọn):
                    </label>
                    <input
                      type="text"
                      value={reportLocation}
                      onChange={(e) => setReportLocation(e.target.value)}
                      placeholder="VD: Mục 2.3 Lý thuyết, Phút thứ 05:20 trong video, Câu hỏi trắc nghiệm số 3..."
                      className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 outline-none font-medium"
                    />
                  </div>

                  {/* Detailed Description */}
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Mô tả chi tiết nội dung sai sót: <span className="text-rose-600">*</span>
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      placeholder="Mô tả cụ thể điểm sai và đề xuất chỉnh sửa để ban biên tập sửa kịp thời nhé..."
                      className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 outline-none font-medium"
                    />
                  </div>

                  <p className="text-[11px] text-slate-400 italic">
                    Báo cáo của bạn sẽ được gửi trực tiếp tới Ban Quản Trị & Giảng Viên để xác minh và cập nhật bài học.
                  </p>

                  {/* Form Footer */}
                  <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setShowReportModal(false)}
                      disabled={isSubmittingReport}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors"
                    >
                      Hủy Bỏ
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmittingReport}
                      className="px-5 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                    >
                      <Flag className="w-3.5 h-3.5" />
                      {isSubmittingReport ? 'Đang Gửi...' : 'Gửi Báo Cáo'}
                    </button>
                  </div>
                </>
              )}
            </form>

          </div>
        </div>
      )}

      {/* ✏️ MODAL CHỈNH SỬA BÀI GIẢNG DÀNH CHO GIẢNG VIÊN & ADMIN */}
      {isEditingLesson && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold border border-purple-200 shadow-2xs">
                  <Edit className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-slate-900 text-base">Chỉnh Sửa Bài Giảng</h3>
                    <span className="bg-purple-100 text-purple-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-purple-200">
                      {user?.role === 'admin' ? 'Quản Trị Viên' : 'Giảng Viên'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-medium">
                    {subjectName} Lớp {subjectGrade} &bull; {chapterTitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditingLesson(false)}
                className="p-2 hover:bg-slate-200 rounded-xl text-slate-400 hover:text-slate-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex items-center border-b border-slate-200 bg-slate-50/50 px-5 pt-2 text-xs font-bold gap-2">
              <button
                type="button"
                onClick={() => setEditTab('info')}
                className={`pb-2.5 px-3 border-b-2 transition-all flex items-center gap-1.5 ${
                  editTab === 'info'
                    ? 'border-purple-600 text-purple-700 font-extrabold'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Video className="w-4 h-4" /> 1. Thông Tin Chung & Video
              </button>
              <button
                type="button"
                onClick={() => setEditTab('markdown')}
                className={`pb-2.5 px-3 border-b-2 transition-all flex items-center gap-1.5 ${
                  editTab === 'markdown'
                    ? 'border-purple-600 text-purple-700 font-extrabold'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <BookOpen className="w-4 h-4" /> 2. Soạn Thảo Lý Thuyết & LaTeX
              </button>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleSaveLessonEdit} className="flex-1 flex flex-col overflow-hidden">
              <div className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
                
                {editMsg && (
                  <div className={`p-3 rounded-xl border flex items-center gap-2 font-bold ${
                    editMsg.isError
                      ? 'bg-red-50 border-red-200 text-red-700'
                      : 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  }`}>
                    {editMsg.isError ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4 text-emerald-600" />}
                    <span>{editMsg.text}</span>
                  </div>
                )}

                {editTab === 'info' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block font-bold text-slate-800 mb-1">
                        Tiêu đề bài giảng: <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        placeholder="VD: Bài 1: Sự đồng biến, nghịch biến của hàm số"
                        className="w-full px-3.5 py-2.5 text-xs font-semibold border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-bold text-slate-800 mb-1">
                          Đường dẫn video YouTube:
                        </label>
                        <input
                          type="text"
                          value={editVideoUrl}
                          onChange={(e) => setEditVideoUrl(e.target.value)}
                          placeholder="https://www.youtube.com/watch?v=... hoặc https://youtu.be/..."
                          className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none"
                        />
                        <p className="text-[11px] text-slate-400 mt-1">Hệ thống hỗ trợ cả link YouTube xem thường và link dạng embed.</p>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-800 mb-1">
                          Thời lượng video:
                        </label>
                        <input
                          type="text"
                          value={editVideoDuration}
                          onChange={(e) => setEditVideoDuration(e.target.value)}
                          placeholder="VD: 18:45"
                          className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-800 mb-1">
                        Tóm tắt bài học:
                      </label>
                      <textarea
                        rows={3}
                        value={editSummary}
                        onChange={(e) => setEditSummary(e.target.value)}
                        placeholder="Tóm tắt ngắn gọn khái niệm cốt lõi của bài giảng..."
                        className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-800 mb-1">
                        Từ khóa bài học (phân cách bằng dấu phẩy):
                      </label>
                      <input
                        type="text"
                        value={editKeyConcepts}
                        onChange={(e) => setEditKeyConcepts(e.target.value)}
                        placeholder="Đạo hàm, Hàm số, Đồng biến, Nghịch biến"
                        className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none"
                      />
                    </div>
                  </div>
                )}

                {editTab === 'markdown' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="font-bold text-slate-800">
                        Nội dung bài học (Hỗ trợ Markdown & công thức Toán LaTeX):
                      </label>
                      <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
                        <button
                          type="button"
                          onClick={() => setEditPreviewMode(false)}
                          className={`px-3 py-1 rounded-md text-[11px] font-bold transition-all ${
                            !editPreviewMode
                              ? 'bg-white text-purple-700 shadow-2xs'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          Chế độ Soạn Thảo
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditPreviewMode(true)}
                          className={`px-3 py-1 rounded-md text-[11px] font-bold transition-all ${
                            editPreviewMode
                              ? 'bg-white text-purple-700 shadow-2xs'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          Xem Trước LaTeX
                        </button>
                      </div>
                    </div>

                    {!editPreviewMode ? (
                      <>
                        <div className="p-2.5 bg-purple-50/70 border border-purple-200 rounded-xl text-[11px] text-purple-900 flex flex-wrap items-center gap-3">
                          <span className="font-bold">Mẫu công thức:</span>
                          <span className="bg-white px-2 py-0.5 rounded border border-purple-200 font-mono text-[11px] font-semibold">{'$y = ax^2 + bx + c$'}</span>
                          <span className="bg-white px-2 py-0.5 rounded border border-purple-200 font-mono text-[11px] font-semibold">{'$\\frac{a}{b}$'}</span>
                          <span className="bg-white px-2 py-0.5 rounded border border-purple-200 font-mono text-[11px] font-semibold">{'$\\sqrt{x}$'}</span>
                          <span className="bg-white px-2 py-0.5 rounded border border-purple-200 font-mono text-[11px] font-semibold">{'$\\int_a^b f(x)dx$'}</span>
                        </div>

                        <textarea
                          rows={14}
                          value={editMarkdown}
                          onChange={(e) => setEditMarkdown(e.target.value)}
                          placeholder="## 1. Định nghĩa&#10;Cho hàm số $y = f(x)$ xác định trên khoảng $K$...&#10;&#10;## 2. Các định lý cơ bản..."
                          className="w-full p-4 font-mono text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none leading-relaxed bg-slate-50/40"
                        />
                      </>
                    ) : (
                      <div className="border border-slate-200 rounded-xl p-6 bg-white min-h-[300px] max-h-[420px] overflow-y-auto">
                        <MathMarkdown content={editMarkdown || '*Chưa có nội dung lý thuyết.*'} />
                      </div>
                    )}
                  </div>
                )}

              </div>

              {/* Form Footer */}
              <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
                <p className="text-[11px] text-slate-400">
                  Sau khi lưu, toàn bộ học sinh khi mở bài giảng sẽ nhìn thấy ngay nội dung mới.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditingLesson(false)}
                    disabled={isSavingEdit}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors text-xs"
                  >
                    Hủy Bỏ
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingEdit}
                    className="px-5 py-2 bg-purple-700 hover:bg-purple-800 disabled:opacity-50 text-white font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5 text-xs"
                  >
                    <Save className="w-4 h-4" />
                    {isSavingEdit ? 'Đang Lưu Thay Đổi...' : 'Lưu Thay Đổi Bài Giảng'}
                  </button>
                </div>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* Floating Widget */}
      <AITutorWidget
        subjectId={lesson.subjectId?._id || lesson.subjectId}
        lessonId={lesson._id}
        subjectName={subjectName}
        lessonTitle={lesson.title}
      />
    </div>
  );
}
