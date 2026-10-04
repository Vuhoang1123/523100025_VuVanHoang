'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '@/lib/api';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'teacher' | 'admin';
  grade: number;
  avatar?: string;
  streakDays?: number;
  school?: string;
  city?: string;
  targetExam?: string;
  targetScore?: number;
  targetUniversity?: string;
  bio?: string;
  phone?: string;
  createdAt?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (data: any) => Promise<User>;
  register: (data: any) => Promise<User>;
  logout: () => void;
  updateUser: (updatedData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  isLoading: true,
  login: async () => ({} as User),
  register: async () => ({} as User),
  logout: () => {},
  updateUser: () => {}
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('studyai_token');
    const savedUser = localStorage.getItem('studyai_user');

    if (savedToken) {
      setToken(savedToken);
      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch (e) {}
      }

      // Validate with server
      api.get('/auth/me')
        .then(res => {
          if (res.data?.user) {
            const u = res.data.user;
            const updatedUser: User = {
              id: u._id || u.id,
              name: u.name,
              email: u.email,
              role: u.role,
              grade: u.grade,
              avatar: u.avatar,
              streakDays: u.streakDays || 1,
              school: u.school || '',
              city: u.city || '',
              targetExam: u.targetExam || 'A00 (Toán - Lý - Hóa)',
              targetScore: u.targetScore || 27,
              targetUniversity: u.targetUniversity || '',
              bio: u.bio || 'Học tập không ngừng, chinh phục ước mơ!',
              phone: u.phone || '',
              createdAt: u.createdAt
            };
            setUser(updatedUser);
            localStorage.setItem('studyai_user', JSON.stringify(updatedUser));
          }
        })
        .catch(() => {
          // Token expired or user deleted after database seed -> clear stale session
          logout();
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }
  }, []);

  const updateUser = (updatedData: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return null;
      const merged = { ...prev, ...updatedData };
      localStorage.setItem('studyai_user', JSON.stringify(merged));
      return merged;
    });
  };

  const login = async (credentials: any): Promise<User> => {
    const res = await api.post('/auth/login', credentials);
    const { token: newToken, user: userData } = res.data;

    setToken(newToken);
    setUser(userData);

    localStorage.setItem('studyai_token', newToken);
    localStorage.setItem('studyai_user', JSON.stringify(userData));
    return userData;
  };

  const register = async (formData: any): Promise<User> => {
    const res = await api.post('/auth/register', formData);
    const { token: newToken, user: userData } = res.data;

    setToken(newToken);
    setUser(userData);

    localStorage.setItem('studyai_token', newToken);
    localStorage.setItem('studyai_user', JSON.stringify(userData));
    return userData;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('studyai_token');
    localStorage.removeItem('studyai_user');
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

