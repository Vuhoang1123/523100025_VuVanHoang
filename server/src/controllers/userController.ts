import { Response } from 'express';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import User from '../models/User.js';
import LessonProgress from '../models/LessonProgress.js';
import LearningProgress from '../models/LearningProgress.js';
import TestAttempt from '../models/TestAttempt.js';
import Subject from '../models/Subject.js';
import { AuthRequest } from '../middleware/auth.js';

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const {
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
    } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'Không tìm thấy người dùng' });
    }

    if (name && name.trim()) user.name = name.trim();
    if (grade && [10, 11, 12].includes(Number(grade))) {
      user.grade = Number(grade) as 10 | 11 | 12;
    }
    if (avatar !== undefined) user.avatar = avatar;
    if (school !== undefined) user.school = school.trim();
    if (city !== undefined) user.city = city.trim();
    if (targetExam !== undefined) user.targetExam = targetExam.trim();
    if (targetScore !== undefined) user.targetScore = Number(targetScore);
    if (targetUniversity !== undefined) user.targetUniversity = targetUniversity.trim();
    if (bio !== undefined) user.bio = bio.trim();
    if (phone !== undefined) user.phone = phone.trim();

    await user.save();

    return res.json({
      message: 'Cập nhật thông tin cá nhân thành công',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        grade: user.grade,
        avatar: user.avatar,
        streakDays: user.streakDays || 1,
        school: user.school || '',
        city: user.city || '',
        targetExam: user.targetExam || 'A00 (Toán - Lý - Hóa)',
        targetScore: user.targetScore || 27,
        targetUniversity: user.targetUniversity || '',
        bio: user.bio || '',
        phone: user.phone || '',
        createdAt: user.createdAt
      }
    });
  } catch (error: any) {
    console.error('Update Profile Error:', error);
    return res.status(500).json({ error: 'Lỗi khi cập nhật thông tin cá nhân' });
  }
};

export const changePassword = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Vui lòng nhập mật khẩu hiện tại và mật khẩu mới' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Mật khẩu mới phải có ít nhất 6 ký tự' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'Không tìm thấy người dùng' });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Mật khẩu hiện tại không chính xác' });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.json({ message: 'Đổi mật khẩu thành công' });
  } catch (error: any) {
    console.error('Change Password Error:', error);
    return res.status(500).json({ error: 'Lỗi khi đổi mật khẩu' });
  }
};

export const toggleBookmark = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { lessonId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(lessonId)) {
      return res.status(400).json({ error: 'ID bài học không hợp lệ' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'Không tìm thấy người dùng' });
    }

    if (!user.bookmarks) {
      user.bookmarks = [];
    }

    const lessonObjId = new mongoose.Types.ObjectId(lessonId);
    const existingIndex = user.bookmarks.findIndex(b => b.toString() === lessonId);

    let isBookmarked = false;
    if (existingIndex > -1) {
      user.bookmarks.splice(existingIndex, 1);
      isBookmarked = false;
    } else {
      user.bookmarks.push(lessonObjId);
      isBookmarked = true;
    }

    await user.save();

    return res.json({
      message: isBookmarked ? 'Đã lưu bài học vào danh sách yêu thích' : 'Đã xóa bài học khỏi danh sách yêu thích',
      isBookmarked,
      bookmarks: user.bookmarks
    });
  } catch (error: any) {
    console.error('Toggle Bookmark Error:', error);
    return res.status(500).json({ error: 'Lỗi khi thao tác bài học yêu thích' });
  }
};

export const getBookmarks = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const user = await User.findById(userId).populate({
      path: 'bookmarks',
      populate: { path: 'subjectId', select: 'name code grade icon' }
    });

    if (!user) {
      return res.status(404).json({ error: 'Không tìm thấy người dùng' });
    }

    return res.json({ bookmarks: user.bookmarks || [] });
  } catch (error: any) {
    return res.status(500).json({ error: 'Lỗi khi lấy danh sách bài học đã lưu' });
  }
};

export const getUserStats = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'Không tìm thấy người dùng' });
    }

    // 1. Calculate Completed Lessons (from both progress schemas for robustness)
    const learningProgs = await LearningProgress.find({ userId });
    const completedFromLearning = learningProgs.reduce((acc, p) => acc + (p.completedLessons?.length || 0), 0);
    const completedFromLesson = await LessonProgress.countDocuments({ userId, status: 'completed' });
    const completedLessonsCount = Math.max(completedFromLearning, completedFromLesson);

    // 2. Fetch all Test Attempts sorted by most recent
    const attempts = await TestAttempt.find({ userId })
      .sort({ submittedAt: -1 })
      .populate({
        path: 'testId',
        select: 'title grade durationMinutes subjectId',
        populate: { path: 'subjectId', select: 'name code grade' }
      });
    
    const totalTestsCount = attempts.length;
    const averageScore = totalTestsCount > 0 
      ? Math.round(attempts.reduce((sum, a) => sum + a.score, 0) / totalTestsCount) 
      : 0;

    const highestScore = totalTestsCount > 0
      ? Math.max(...attempts.map(a => a.score))
      : 0;

    const totalCorrectCount = attempts.reduce((sum, a) => sum + (a.correctCount || 0), 0);
    const totalQuestionsCount = attempts.reduce((sum, a) => sum + (a.totalQuestions || 0), 0);
    const accuracyRate = totalQuestionsCount > 0
      ? Math.round((totalCorrectCount / totalQuestionsCount) * 100)
      : 0;

    // 3. Estimate Total Study Time (minutes)
    const testTimeMinutes = Math.round(attempts.reduce((sum, a) => sum + (a.timeSpentSeconds || 0), 0) / 60);
    const lessonTimeMinutes = completedLessonsCount * 25;
    const totalStudyHours = Math.round(((testTimeMinutes + lessonTimeMinutes) / 60) * 10) / 10;

    // 4. Calculate Gamified XP & Level
    const streakDays = user.streakDays || 1;
    const calculatedXp = (completedLessonsCount * 120) + (totalTestsCount * 150) + (streakDays * 50) + (averageScore >= 80 ? 250 : 50);
    const level = Math.floor(calculatedXp / 450) + 1;
    const levelBaseXp = (level - 1) * 450;
    const nextLevelXp = level * 450;
    const levelProgressPercent = Math.min(100, Math.round(((calculatedXp - levelBaseXp) / 450) * 100));

    let levelTitle = 'Tân Binh Khởi Động';
    if (level >= 10) levelTitle = 'Thủ Khoa Toàn Năng 👑';
    else if (level >= 7) levelTitle = 'Chiến Binh Đề Thi ⚡';
    else if (level >= 5) levelTitle = 'Bậc Thầy Ôn Luyện 🌟';
    else if (level >= 3) levelTitle = 'Học Giả Chăm Chỉ 📚';

    // 5. Recent 5 Test Attempts
    const recentAttempts = attempts.slice(0, 5).map(a => {
      const test = a.testId as any;
      const sub = test?.subjectId as any;
      return {
        id: a._id,
        title: test?.title || 'Bài kiểm tra trắc nghiệm',
        subjectName: sub?.name || 'Môn học',
        subjectCode: sub?.code || 'math',
        score: a.score,
        correctCount: a.correctCount,
        totalQuestions: a.totalQuestions,
        timeSpentSeconds: a.timeSpentSeconds || 0,
        submittedAt: a.submittedAt
      };
    });

    // 6. Badges & Achievements
    const hasAcademicGoals = Boolean(user.school && user.targetUniversity && user.targetScore);
    const badges = [
      {
        id: 'first_step',
        title: 'Tân Binh Xuất Kích',
        desc: 'Hoàn thành bài học hoặc đề thi đầu tiên',
        icon: 'Rocket',
        color: 'from-blue-500 to-indigo-600',
        unlocked: completedLessonsCount >= 1 || totalTestsCount >= 1,
        progress: Math.min(100, ((completedLessonsCount + totalTestsCount) >= 1 ? 100 : 0))
      },
      {
        id: 'streak_flame',
        title: 'Ngọn Lửa Tri Thức',
        desc: 'Duy trì chuỗi học tập liên tục từ 3 ngày trở lên',
        icon: 'Flame',
        color: 'from-amber-500 to-orange-600',
        unlocked: streakDays >= 3,
        progress: Math.min(100, Math.round((streakDays / 3) * 100))
      },
      {
        id: 'test_warrior',
        title: 'Chiến Binh Đề Thi',
        desc: 'Luyện tập và hoàn thành ít nhất 3 đề thi trắc nghiệm',
        icon: 'Trophy',
        color: 'from-purple-500 to-pink-600',
        unlocked: totalTestsCount >= 3,
        progress: Math.min(100, Math.round((totalTestsCount / 3) * 100))
      },
      {
        id: 'top_score',
        title: 'Bách Phát Bách Trúng',
        desc: 'Đạt điểm từ 85% trở lên ở một bài kiểm tra',
        icon: 'Target',
        color: 'from-emerald-500 to-teal-600',
        unlocked: highestScore >= 85,
        progress: highestScore >= 85 ? 100 : Math.round((highestScore / 85) * 100)
      },
      {
        id: 'book_scholar',
        title: 'Nhà Thông Thái',
        desc: 'Hoàn thành từ 5 bài học lý thuyết các môn',
        icon: 'BookOpen',
        color: 'from-cyan-500 to-blue-600',
        unlocked: completedLessonsCount >= 5,
        progress: Math.min(100, Math.round((completedLessonsCount / 5) * 100))
      },
      {
        id: 'target_master',
        title: 'Mục Tiêu Vững Vàng',
        desc: 'Thiết lập đầy đủ trường THPT, khối thi & trường ĐH mơ ước',
        icon: 'Award',
        color: 'from-rose-500 to-pink-600',
        unlocked: hasAcademicGoals,
        progress: (user.school ? 33 : 0) + (user.targetUniversity ? 34 : 0) + (user.targetScore ? 33 : 0)
      }
    ];

    // 7. Subject Progress Summary
    const subjects = await Subject.find({ grade: user.grade || 10 });
    const subjectProgress = subjects.map(s => {
      const prog = learningProgs.find(lp => lp.subjectId.toString() === s._id.toString());
      const subjectAttempts = attempts.filter(a => {
        const t = a.testId as any;
        return t?.subjectId?._id?.toString() === s._id.toString() || t?.subjectId?.toString() === s._id.toString();
      });
      const subAvg = subjectAttempts.length > 0
        ? Math.round(subjectAttempts.reduce((sum, a) => sum + a.score, 0) / subjectAttempts.length)
        : 0;

      return {
        id: s._id,
        name: s.name,
        code: s.code,
        completedLessons: prog ? prog.completedLessons.length : 0,
        testsCount: subjectAttempts.length,
        averageScore: subAvg
      };
    });

    return res.json({
      stats: {
        streakDays,
        completedLessonsCount,
        totalTestsCount,
        averageScore,
        highestScore,
        totalCorrectCount,
        totalQuestionsCount,
        accuracyRate,
        totalStudyHours,
        bookmarksCount: user.bookmarks?.length || 0,
        grade: user.grade,
        school: user.school || '',
        city: user.city || '',
        targetExam: user.targetExam || 'A00 (Toán - Lý - Hóa)',
        targetScore: user.targetScore || 27,
        targetUniversity: user.targetUniversity || '',
        bio: user.bio || 'Học tập không ngừng, chinh phục ước mơ!',
        phone: user.phone || '',
        avatar: user.avatar || '',
        createdAt: user.createdAt,
        xp: calculatedXp,
        level,
        levelTitle,
        nextLevelXp,
        levelProgressPercent,
        badges,
        recentAttempts,
        subjectProgress
      }
    });
  } catch (error: any) {
    console.error('Get User Stats Error:', error);
    return res.status(500).json({ error: 'Lỗi khi lấy thống kê cá nhân' });
  }
};

