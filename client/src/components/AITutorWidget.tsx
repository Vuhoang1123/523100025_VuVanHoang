'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, MessageSquare, X, Send, Bot, User, Loader2, BookOpen, Flag, History, PlusCircle, Clock, ChevronRight, ImagePlus, Image as ImageIcon } from 'lucide-react';
import api from '@/lib/api';
import MathMarkdown from '@/components/MathMarkdown';

interface AITutorWidgetProps {
  subjectId?: string;
  lessonId?: string;
  subjectName?: string;
  lessonTitle?: string;
}

interface Message {
  role: 'user' | 'assistant';
  text: string;
  image?: string;
}

export default function AITutorWidget({ subjectId, lessonId, subjectName, lessonTitle }: AITutorWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text: `Xin chào em! Thầy/cô là **StudyAI Tutor**. ${
        lessonTitle ? `Em đang học bài **${lessonTitle}**.` : ''
      } Em có thắc mắc gì về bài học hoặc cần hướng dẫn giải bài tập không?`
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // Report Modal State
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportSuccess, setReportSuccess] = useState('');

  // History State
  const [historyList, setHistoryList] = useState<any[]>([]);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    if (isOpen && messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [messages, isOpen, loading]);

  const fetchHistory = async () => {
    setLoadingHistory(true);
    try {
      const res = await api.get('/ai/conversations');
      setHistoryList(res.data.conversations || []);
    } catch (err) {
      console.error('Fetch AI History error:', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleOpenHistory = () => {
    if (!showHistoryDrawer) {
      fetchHistory();
    }
    setShowHistoryDrawer(!showHistoryDrawer);
    setShowReportModal(false);
  };

  const loadConversation = (conv: any) => {
    setConversationId(conv._id);
    const convMsgs = (conv.messages || []).map((m: any) => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      text: m.text
    }));
    setMessages(
      convMsgs.length > 0
        ? convMsgs
        : [
            {
              role: 'assistant',
              text: `Cuộc trò chuyện: **${conv.title || 'Hỏi đáp AI'}** đã được tải lại.`
            }
          ]
    );
    setShowHistoryDrawer(false);
  };

  const startNewChat = () => {
    setConversationId(null);
    setMessages([
      {
        role: 'assistant',
        text: `Xin chào em! Thầy/cô là **StudyAI Tutor**. ${
          lessonTitle ? `Em đang học bài **${lessonTitle}**.` : ''
        } Em có thắc mắc gì về bài học hoặc cần hướng dẫn giải bài tập không?`
      }
    ]);
    setShowHistoryDrawer(false);
    setShowReportModal(false);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Vui lòng chọn tệp hình ảnh (PNG, JPG, WEBP)!');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert('Kích thước ảnh không được vượt quá 10MB!');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setSelectedImage(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const file = items[i].getAsFile();
        if (file) {
          const reader = new FileReader();
          reader.onload = (event) => {
            setSelectedImage(event.target?.result as string);
          };
          reader.readAsDataURL(file);
          break;
        }
      }
    }
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSendMessage = async (e?: React.FormEvent, customText?: string) => {
    if (e) e.preventDefault();
    const textToSend = customText || inputMessage;
    const imageToSend = selectedImage;

    if ((!textToSend.trim() && !imageToSend) || loading) return;

    const userDisplayText = textToSend.trim() || '📸 [Hình ảnh bài tập]';
    const newMessages: Message[] = [
      ...messages,
      { role: 'user' as const, text: userDisplayText, image: imageToSend || undefined }
    ];
    setMessages(newMessages);
    setInputMessage('');
    setSelectedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setLoading(true);

    try {
      const res = await api.post('/ai/chat', {
        message: textToSend.trim(),
        image: imageToSend || undefined,
        subjectId,
        lessonId,
        conversationId
      });

      const { reply, conversationId: newConvId } = res.data;
      if (newConvId) setConversationId(newConvId);

      setMessages([...newMessages, { role: 'assistant', text: reply }]);
    } catch (err: any) {
      console.error('AI Chat Error:', err);
      const errReply = err.response?.data?.error || 'Rất tiếc, đã có lỗi kết nối với Trợ lý AI. Em vui lòng thử lại sau nhé!';
      setMessages([
        ...newMessages,
        {
          role: 'assistant',
          text: errReply
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSendReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportReason.trim()) return;
    try {
      await api.post('/reports', {
        contentType: 'ai_response',
        targetId: lessonId || null,
        title: `Báo cáo câu trả lời AI tại bài: ${lessonTitle || 'Chung'}`,
        reason: reportReason
      });
      setReportSuccess('Đã gửi báo cáo thành công! Thầy cô sẽ kiểm tra và phản hồi.');
      setReportReason('');
      setTimeout(() => {
        setShowReportModal(false);
        setReportSuccess('');
      }, 2000);
    } catch (err: any) {
      alert('Không thể gửi báo cáo');
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Action Button with Animated Robot Avatar */}
      {!isOpen && (
        <div className="relative group cursor-pointer" onClick={() => setIsOpen(true)}>
          {/* Animated Speech Bubble Badge above Robot */}
          <div className="absolute -top-10 right-2 bg-slate-900 text-white text-[11px] font-extrabold px-3.5 py-1.5 rounded-2xl shadow-xl border border-purple-400/40 flex items-center gap-1.5 whitespace-nowrap animate-bounce transition-all group-hover:scale-105 z-10">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-spin" />
            <span>Hỏi AI Tutor ngay! 🤖</span>
            <div className="absolute -bottom-1 right-6 w-2.5 h-2.5 bg-slate-900 rotate-45 border-r border-b border-purple-400/40"></div>
          </div>

          {/* Animated Robot Avatar Button */}
          <button
            type="button"
            className="relative flex items-center gap-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-extrabold px-4.5 py-3 rounded-full shadow-2xl shadow-indigo-500/50 border-2 border-white/30 transition-all duration-300 group-hover:scale-110 group-hover:shadow-purple-500/60 active:scale-95"
          >
            {/* Animated 3D Robot Head Icon */}
            <div className="relative w-9 h-9 flex items-center justify-center bg-white/20 rounded-full border border-white/40 backdrop-blur-xs">
              {/* Glowing Top Antenna */}
              <div className="absolute -top-2.5 w-2.5 h-2.5 bg-amber-400 rounded-full animate-ping"></div>
              <div className="absolute -top-2.5 w-2.5 h-2.5 bg-amber-300 rounded-full shadow-sm shadow-amber-300"></div>

              {/* Robot Face SVG with Winking/Blinking Eyes */}
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-6 h-6 text-white group-hover:rotate-12 transition-transform duration-300"
              >
                <rect x="3" y="10" width="18" height="11" rx="3" className="fill-white/10" />
                <path d="M12 5v5" />
                {/* Eyes */}
                <circle cx="8.5" cy="15" r="1.5" className="fill-amber-300 stroke-amber-300 animate-pulse" />
                <circle cx="15.5" cy="15" r="1.5" className="fill-amber-300 stroke-amber-300 animate-pulse" />
                {/* Smile */}
                <path d="M9 18c1.5 1 4.5 1 6 0" className="stroke-white" />
              </svg>

              {/* Online Indicator Badge */}
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-slate-900 rounded-full animate-pulse"></span>
            </div>

            {/* Text Label */}
            <span className="text-sm font-black tracking-wide pr-1">Hỏi AI Tutor</span>
          </button>
        </div>
      )}

      {/* Chat Window Container */}
      {isOpen && (
        <div className="w-[360px] sm:w-[420px] h-[520px] max-h-[calc(100vh-100px)] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden transition-all duration-300 relative">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-3.5 text-white flex items-center justify-between shadow-md shrink-0">
            <div className="flex items-center gap-3">
              {/* Animated Robot Avatar in Header */}
              <div className="relative w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/30 shadow-inner">
                <div className="absolute -top-1 w-2 h-2 bg-amber-400 rounded-full animate-ping"></div>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-6 h-6 text-white"
                >
                  <rect x="3" y="10" width="18" height="11" rx="3" className="fill-white/10" />
                  <path d="M12 5v5" />
                  <circle cx="8.5" cy="15" r="1.5" className="fill-amber-300 stroke-amber-300 animate-pulse" />
                  <circle cx="15.5" cy="15" r="1.5" className="fill-amber-300 stroke-amber-300 animate-pulse" />
                  <path d="M9 18c1.5 1 4.5 1 6 0" className="stroke-white" />
                </svg>
              </div>
              <div>
                <h3 className="font-extrabold text-sm leading-snug flex items-center gap-1.5 tracking-wide">
                  StudyAI Tutor 🤖
                  <span className="bg-emerald-400 text-slate-900 text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
                    Online
                  </span>
                </h3>
                {lessonTitle ? (
                  <p className="text-[11px] text-blue-100 flex items-center gap-1 truncate max-w-[200px] font-medium">
                    <BookOpen className="w-3 h-3 text-amber-300 shrink-0" />
                    {lessonTitle}
                  </p>
                ) : (
                  <p className="text-[11px] text-blue-100 font-medium">Trợ lý AI 4 môn Toán, Lý, Hóa, Anh</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleOpenHistory}
                title="Lịch sử cuộc trò chuyện AI"
                className={`p-1.5 rounded-lg transition-colors ${
                  showHistoryDrawer ? 'bg-white/30 text-white' : 'hover:bg-white/20 text-white'
                }`}
              >
                <History className="w-4 h-4" />
              </button>
              <button
                onClick={startNewChat}
                title="Bắt đầu cuộc trò chuyện mới"
                className="p-1.5 rounded-lg hover:bg-white/20 text-white transition-colors"
              >
                <PlusCircle className="w-4 h-4 text-amber-300" />
              </button>
              <button
                onClick={() => {
                  setShowReportModal(!showReportModal);
                  setShowHistoryDrawer(false);
                }}
                title="Báo cáo câu trả lời AI chưa chính xác"
                className="p-1.5 rounded-lg hover:bg-white/20 text-white transition-colors"
              >
                <Flag className="w-4 h-4 text-rose-300" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/20 text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* History Drawer Overlay */}
          {showHistoryDrawer && (
            <div className="absolute inset-0 bg-white z-30 flex flex-col transition-all duration-300">
              <div className="p-4 bg-gradient-to-r from-purple-700 to-indigo-700 text-white flex items-center justify-between shadow-md">
                <h4 className="font-extrabold text-xs flex items-center gap-1.5">
                  <History className="w-4 h-4 text-amber-300" /> Lịch Sử Trò Chuyện AI
                </h4>
                <div className="flex items-center gap-2">
                  <button
                    onClick={startNewChat}
                    className="px-2.5 py-1 bg-amber-400 hover:bg-amber-500 text-slate-900 text-[11px] font-black rounded-lg shadow-xs flex items-center gap-1"
                  >
                    <PlusCircle className="w-3.5 h-3.5" /> Tạo Mới
                  </button>
                  <button onClick={() => setShowHistoryDrawer(false)} className="text-white hover:text-slate-200">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 p-4 overflow-y-auto space-y-2.5 bg-slate-50 text-xs">
                {loadingHistory ? (
                  <div className="py-12 text-center text-slate-500 font-bold space-y-2">
                    <Loader2 className="w-5 h-5 animate-spin text-purple-700 mx-auto" />
                    <p>Đang tải danh sách cuộc trò chuyện...</p>
                  </div>
                ) : historyList.length > 0 ? (
                  historyList.map((item: any) => (
                    <div
                      key={item._id}
                      onClick={() => loadConversation(item)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        conversationId === item._id
                          ? 'bg-purple-50 border-purple-300 font-bold text-purple-900 shadow-xs'
                          : 'bg-white border-slate-200 hover:border-purple-200 hover:bg-purple-50/30 text-slate-800'
                      }`}
                    >
                      <div className="space-y-1 min-w-0 flex-1">
                        <p className="font-bold text-slate-900 truncate text-xs">
                          {item.title || 'Cuộc trò chuyện AI'}
                        </p>
                        <div className="flex items-center gap-2 text-[10px] text-slate-400 font-medium">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {new Date(item.updatedAt || item.createdAt).toLocaleDateString('vi-VN')}
                          </span>
                          <span>• {item.messages?.length || 0} tin nhắn</span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </div>
                  ))
                ) : (
                  <div className="py-12 text-center text-slate-400 space-y-2">
                    <MessageSquare className="w-8 h-8 mx-auto text-slate-300" />
                    <p className="font-medium">Chưa có lịch sử trò chuyện nào.</p>
                    <p className="text-[11px]">Hãy đặt câu hỏi đầu tiên để lưu vào lịch sử nhé!</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Report Modal */}
          {showReportModal && (
            <div className="absolute inset-0 bg-white/95 backdrop-blur-md z-30 p-5 flex flex-col justify-center space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <h4 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                  <Flag className="w-4 h-4 text-rose-600" /> Báo Cáo Nội Dung Chưa Chính Xác
                </h4>
                <button onClick={() => setShowReportModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {reportSuccess ? (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl text-center">
                  {reportSuccess}
                </div>
              ) : (
                <form onSubmit={handleSendReport} className="space-y-3 text-xs">
                  <p className="text-slate-600">Mô tả lý do hoặc câu trả lời chưa chính xác để giảng viên kiểm duyệt:</p>
                  <textarea
                    rows={4}
                    required
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    placeholder="Nhập chi tiết lỗi sai hoặc nội dung chưa đúng..."
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl outline-none font-medium text-slate-800"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowReportModal(false)}
                      className="px-3 py-1.5 bg-slate-100 text-slate-700 font-bold rounded-xl"
                    >
                      Hủy
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl"
                    >
                      Gửi Báo Cáo
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Messages Scroll Area */}
          <div ref={messagesContainerRef} className="flex-1 min-h-0 p-4 overflow-y-auto space-y-3 bg-slate-50/60 text-xs sm:text-sm">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="relative w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-blue-600 text-white flex items-center justify-center shrink-0 mt-1 shadow-md shadow-purple-500/20 border border-white/40">
                    <div className="absolute -top-1 w-1.5 h-1.5 bg-amber-400 rounded-full animate-ping"></div>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4.5 h-4.5 text-white">
                      <rect x="3" y="10" width="18" height="11" rx="3" className="fill-white/10" />
                      <path d="M12 5v5" />
                      <circle cx="8.5" cy="15" r="1.5" className="fill-amber-300 stroke-amber-300 animate-pulse" />
                      <circle cx="15.5" cy="15" r="1.5" className="fill-amber-300 stroke-amber-300 animate-pulse" />
                      <path d="M9 18c1.5 1 4.5 1 6 0" className="stroke-white" />
                    </svg>
                  </div>
                )}
                <div
                  className={`max-w-[85%] p-3.5 rounded-2xl ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white rounded-tr-none shadow-md shadow-indigo-500/20 font-medium'
                      : 'bg-white text-slate-800 border border-purple-100/80 rounded-tl-none shadow-sm font-medium'
                  }`}
                >
                  {msg.role === 'user' ? (
                    <div>
                      {msg.image && (
                        <div className="mb-2 max-w-full rounded-xl overflow-hidden border border-white/30 shadow-sm bg-black/10">
                          <img
                            src={msg.image}
                            alt="Ảnh bài tập đính kèm"
                            className="max-h-48 w-full object-contain rounded-lg"
                          />
                        </div>
                      )}
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                    </div>
                  ) : (
                    <MathMarkdown content={msg.text} className="text-xs sm:text-sm" />
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2.5 text-slate-600 text-xs pl-2 py-1">
                <div className="w-6 h-6 rounded-lg bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Bot className="w-3.5 h-3.5 animate-spin text-amber-300" />
                </div>
                <span className="font-semibold italic">Robot AI Tutor đang suy nghĩ và giải đáp...</span>
              </div>
            )}
          </div>

          {/* Quick Prompts & Modes */}
          <div className="px-3 py-2 bg-slate-100 border-t border-slate-200/60 space-y-1.5 shrink-0">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => handleSendMessage(undefined, `Tạo 2 câu hỏi trắc nghiệm tương tự bài ${lessonTitle || 'học'}`)}
                className="text-[11px] font-bold bg-amber-50 hover:bg-amber-100 text-amber-800 px-2.5 py-1 rounded-lg border border-amber-200 shrink-0 transition-colors"
              >
                🎯 Tạo bài tập tương tự
              </button>
              <button
                type="button"
                onClick={() => handleSendMessage(undefined, `Giải thích chi tiết khái niệm trong bài ${lessonTitle || 'học'}`)}
                className="text-[11px] font-bold bg-blue-50 hover:bg-blue-100 text-blue-800 px-2.5 py-1 rounded-lg border border-blue-200 shrink-0 transition-colors"
              >
                💡 Giải thích lý thuyết
              </button>
              <button
                type="button"
                onClick={() => handleSendMessage(undefined, `Hướng dẫn tôi phương pháp giải bài tập bài này`)}
                className="text-[11px] font-bold bg-purple-50 hover:bg-purple-100 text-purple-800 px-2.5 py-1 rounded-lg border border-purple-200 shrink-0 transition-colors"
              >
                📝 Phương pháp giải
              </button>
            </div>
          </div>

          {/* Selected Image Preview */}
          {selectedImage && (
            <div className="px-3 py-2 bg-purple-50/90 border-t border-purple-200 flex items-center justify-between gap-2 shrink-0 animate-in fade-in duration-200">
              <div className="flex items-center gap-2.5 overflow-hidden">
                <img
                  src={selectedImage}
                  alt="Ảnh bài tập"
                  className="w-11 h-11 object-cover rounded-lg border border-purple-300 shrink-0 shadow-xs"
                />
                <div className="text-[11px] leading-tight truncate">
                  <p className="font-bold text-purple-950 truncate">Đã đính kèm ảnh bài tập</p>
                  <p className="text-purple-600 text-[10px]">AI sẽ đọc đề và giải chi tiết</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRemoveImage}
                className="p-1 hover:bg-purple-200/60 text-purple-700 hover:text-red-600 rounded-lg transition-colors shrink-0"
                title="Xóa ảnh"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Input Box */}
          <form onSubmit={handleSendMessage} className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageChange}
              accept="image/*"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Tải ảnh bài tập lên (hoặc dán Ctrl+V)"
              className={`p-2 rounded-xl border transition-all shrink-0 flex items-center justify-center ${
                selectedImage
                  ? 'bg-purple-100 text-purple-800 border-purple-300 ring-2 ring-purple-400/40'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-purple-700 border-slate-200'
              }`}
            >
              <ImagePlus className="w-4 h-4" />
            </button>
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onPaste={handlePaste}
              placeholder={selectedImage ? "Thêm ghi chú cho ảnh bài tập..." : "Hỏi AI hoặc dán ảnh bài tập (Ctrl+V)..."}
              className="flex-1 bg-slate-100 border border-slate-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
            <button
              type="submit"
              disabled={(!inputMessage.trim() && !selectedImage) || loading}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white p-2.5 rounded-xl shadow-md transition-all shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
