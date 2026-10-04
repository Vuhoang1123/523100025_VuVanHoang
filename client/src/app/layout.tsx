import './globals.css';
import React from 'react';
import { AuthProvider } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AITutorWidget from '@/components/AITutorWidget';

export const metadata = {
  title: 'StudyAI - Website Học Tập Tích Hợp AI Lớp 10, 11, 12',
  description: 'Hỗ trợ học sinh học 4 môn Toán, Vật lý, Hóa học và Tiếng Anh tích hợp Trợ lý AI Tutor thông minh, ôn luyện và kiểm tra tính giờ.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/katex@0.16.10/dist/katex.min.css"
          crossOrigin="anonymous"
        />
      </head>
      <body className="bg-slate-50 text-slate-900 min-h-screen flex flex-col antialiased">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">
            {children}
          </main>
          <Footer />
          <AITutorWidget />
        </AuthProvider>
      </body>
    </html>
  );
}

