import React from 'react';
import { Sparkles, Heart } from 'lucide-react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="mt-auto bg-slate-950 text-slate-400 text-xs border-t border-slate-900">
      <div className="max-w-7xl mx-auto px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3 font-extrabold text-white">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-purple-500/20">
              <Sparkles className="w-4 h-4 text-purple-200" />
            </div>
            <span className="text-base font-black tracking-tight">
              Study<span className="text-purple-400">AI</span> Platform
            </span>
          </div>

          <p className="text-center md:text-left text-xs text-slate-400 max-w-md font-medium leading-relaxed">
            Hệ thống học tập cá nhân hóa & luyện đề trắc nghiệm chuẩn cấu trúc bộ GD&ĐT dành cho học sinh Lớp 10, 11, 12.
          </p>

          <p className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
            Phát triển với <Heart className="w-4 h-4 text-rose-500 fill-rose-500 animate-pulse" /> bởi Đội ngũ StudyAI
          </p>
        </div>

        <div className="pt-6 border-t border-slate-900 text-center text-[11px] text-slate-600 font-medium">
          © {new Date().getFullYear()} StudyAI • Mọi quyền được bảo lưu.
        </div>
      </div>
    </footer>
  );
}
