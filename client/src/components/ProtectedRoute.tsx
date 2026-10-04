'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAdminRole?: boolean;
  requireTeacherOrAdmin?: boolean;
}

export default function ProtectedRoute({
  children,
  requireAdminRole = false,
  requireTeacherOrAdmin = false
}: ProtectedRouteProps) {
  const { user, token, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!token || !user) {
        router.push('/login');
      } else if (requireAdminRole && user.role !== 'admin') {
        router.push('/dashboard');
      } else if (requireTeacherOrAdmin && !['teacher', 'admin'].includes(user.role)) {
        router.push('/dashboard');
      }
    }
  }, [user, token, isLoading, requireAdminRole, requireTeacherOrAdmin, router]);

  if (isLoading || !user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <p className="text-xs font-semibold text-slate-500">Đang xác thực quyền truy cập...</p>
      </div>
    );
  }

  if (requireAdminRole && user.role !== 'admin') {
    return null;
  }

  if (requireTeacherOrAdmin && !['teacher', 'admin'].includes(user.role)) {
    return null;
  }

  return <>{children}</>;
}

