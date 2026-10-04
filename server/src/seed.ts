import dotenv from 'dotenv';
dotenv.config();

import bcrypt from 'bcryptjs';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Subject from './models/Subject.js';
import Chapter from './models/Chapter.js';
import Lesson from './models/Lesson.js';
import Question from './models/Question.js';
import Test from './models/Test.js';
import LessonProgress from './models/LessonProgress.js';

export const seedDatabase = async () => {
  console.log('[Seed] Starting database seeding for Grade 10, 11, 12 FULL CURRICULUM on MongoDB (localhost:27017)...');
  await connectDB();

  // Clear existing collections
  await User.deleteMany({});
  await Subject.deleteMany({});
  await Chapter.deleteMany({});
  await Lesson.deleteMany({});
  await Question.deleteMany({});
  await Test.deleteMany({});
  await LessonProgress.deleteMany({});

  // 1. Create Default Users
  const hashedPassword = await bcrypt.hash('123456', 10);
  await User.create({
    name: 'Nguyễn Văn Học Sinh',
    email: 'student@studyai.edu.vn',
    password: hashedPassword,
    role: 'student',
    grade: 10,
    streakDays: 3
  });

  await User.create({
    name: 'Trần Thị Quản Trị Viên',
    email: 'admin@studyai.edu.vn',
    password: hashedPassword,
    role: 'admin',
    grade: 12
  });

  await User.create({
    name: 'Thầy Nguyễn Văn Giảng Viên',
    email: 'teacher@studyai.edu.vn',
    password: hashedPassword,
    role: 'teacher',
    grade: 12
  });

  console.log('[Seed] Created default users (student, teacher, admin)');

  const grades = [10, 11, 12];
  const subjectTypes = [
    { name: 'Toán Học', code: 'math' as const, icon: 'Calculator' },
    { name: 'Vật Lý', code: 'physics' as const, icon: 'Atom' },
    { name: 'Hóa Học', code: 'chemistry' as const, icon: 'FlaskConical' },
    { name: 'Tiếng Anh', code: 'english' as const, icon: 'Languages' }
  ];

  let totalChaptersSeeded = 0;
  let totalLessonsSeeded = 0;
  let totalQuestionsSeeded = 0;

  for (const grade of grades) {
    for (const subInfo of subjectTypes) {
      const subject = await Subject.create({
        name: subInfo.name,
        code: subInfo.code,
        description: `Chương trình ${subInfo.name} Lớp ${grade} đầy đủ lý thuyết & bài tập chuẩn Bộ Giáo Dục & Đào Tạo`,
        icon: subInfo.icon,
        grade
      });

      // Curriculum definition: 5 Chapters per subject per grade
      const curriculum = getCurriculumData(subInfo.code, grade);
      const allQuestionIdsForSubject: any[] = [];

      for (let cIdx = 0; cIdx < curriculum.length; cIdx++) {
        const cData = curriculum[cIdx];
        const chapter = await Chapter.create({
          subjectId: subject._id,
          title: cData.title,
          order: cIdx + 1,
          description: cData.description
        });
        totalChaptersSeeded++;

        const lesson = await Lesson.create({
          chapterId: chapter._id,
          subjectId: subject._id,
          title: cData.lessonTitle,
          order: 1,
          summary: cData.summary,
          keyConcepts: cData.keyConcepts,
          videoUrl: cData.videoUrl,
          videoDuration: cData.videoDuration,
          contentMarkdown: cData.contentMarkdown,
          averageRating: 4.8,
          ratingCount: 5,
          ratings: [
            { userName: 'Nguyễn Văn Học Sinh', rating: 5, comment: 'Bài giảng dễ hiểu, lý thuyết cô đọng đầy đủ!', createdAt: new Date() },
            { userName: 'Trần Minh Anh', rating: 5, comment: 'Ví dụ minh họa và công thức LaTeX rất trực quan!', createdAt: new Date() }
          ]
        });
        totalLessonsSeeded++;

        // 6 Distinct Questions per chapter -> 5 chapters x 6 = 30 questions for subject/grade
        const chapterQuestions = generateChapterQuestions(subInfo.code, grade, cIdx, subject._id, chapter._id, lesson._id);
        for (const qData of chapterQuestions) {
          const q = await Question.create(qData);
          allQuestionIdsForSubject.push(q._id);
          totalQuestionsSeeded++;
        }
      }

      // Create 30-question Test for this subject/grade
      await Test.create({
        title: `Đề Thi Thử ${subInfo.name} Lớp ${grade} (30 Câu - 45 Phút)`,
        subjectId: subject._id,
        grade,
        durationMinutes: 45,
        totalQuestions: allQuestionIdsForSubject.length,
        questions: allQuestionIdsForSubject,
        isPublished: true
      });
    }
  }

  console.log(`[Seed Finished] Successfully seeded FULL CURRICULUM: ${totalChaptersSeeded} Chapters, ${totalLessonsSeeded} Detailed Markdown Lessons, ${totalQuestionsSeeded} Unique Questions & 30-Question Tests across Grades 10–12!`);
};

// Curriculum Definition Generator
function getCurriculumData(code: string, grade: number) {
  if (code === 'math') {
    if (grade === 10) {
      return [
        {
          title: 'Chương 1: Mệnh Đề và Tập Hợp',
          description: 'Khái niệm mệnh đề toán học, tập hợp & các phép toán giao, hợp, hiệu',
          lessonTitle: 'Bài 1: Mệnh đề toán học & Các phép toán trên Tập hợp',
          summary: 'Nắm vững định nghĩa mệnh đề, mệnh đề kéo theo, mệnh đề đảo và phép toán giao, hợp, hiệu tập hợp.',
          keyConcepts: ['Mệnh đề', 'Tập hợp', 'Giao $A \\cap B$', 'Hợp $A \\cup B$'],
          videoUrl: 'https://www.youtube-nocookie.com/embed/jfKfPfyJRdk',
          videoDuration: '16:45',
          contentMarkdown: `## 1. Mệnh đề toán học
- **Mệnh đề** là một câu khẳng định đúng hoặc một câu khẳng định sai. Một mệnh đề không thể vừa đúng vừa sai.
- **Mệnh đề phủ định**: Phủ định của mệnh đề $P$ kí hiệu là $\\overline{P}$.
- **Mệnh đề kéo theo**: $P \\Rightarrow Q$ (Đọc là "Nếu $P$ thì $Q$"). Mệnh đề này chỉ sai khi $P$ đúng và $Q$ sai.

## 2. Tập hợp & Các phép toán tập hợp
- **Phép giao**: $A \\cap B = \\{x \\mid x \\in A \\text{ và } x \\in B\\}$.
- **Phép hợp**: $A \\cup B = \\{x \\mid x \\in A \\text{ hoặc } x \\in B\\}$.
- **Phép hiệu**: $A \\setminus B = \\{x \\mid x \\in A \\text{ và } x \\notin B\\}$.

## 3. Bài tập minh họa
- Cho $A = \\{1, 2, 3, 4\\}$ và $B = \\{3, 4, 5, 6\\}$.
- Ta có $A \\cap B = \\{3, 4\\}$, $A \\cup B = \\{1, 2, 3, 4, 5, 6\\}$.`
        },
        {
          title: 'Chương 2: Bất Phương Trình Bậc Nhất 2 Ẩn',
          description: 'Biểu diễn miền nghiệm của bất phương trình & hệ bất phương trình bậc nhất 2 ẩn',
          lessonTitle: 'Bài 1: Biểu diễn Miền nghiệm Bất phương trình bậc nhất 2 ẩn',
          summary: 'Hiểu cách xác định nửa mặt phẳng nghiệm của bất phương trình $ax + by \\le c$.',
          keyConcepts: ['Bất phương trình', 'Miền nghiệm', 'Nửa mặt phẳng'],
          videoUrl: 'https://www.youtube-nocookie.com/embed/jfKfPfyJRdk',
          videoDuration: '14:20',
          contentMarkdown: `## 1. Bất phương trình bậc nhất 2 ẩn
- Dạng tổng quát: $ax + by < c$, $ax + by \\le c$, $ax + by > c$, $ax + by \\ge c$ (trong đó $a^2 + b^2 \\neq 0$).

## 2. Cách xác định miền nghiệm
- Bước 1: Vẽ đường thẳng $d: ax + by = c$.
- Bước 2: Lấy gốc tọa độ $O(0,0)$ (nếu $O \\notin d$) thế vào biểu thức $ax + by$.
- Bước 3: Kết luận nửa mặt phẳng chứa điểm $O$ hoặc không chứa điểm $O$.`
        },
        {
          title: 'Chương 3: Hàm Số Bậc Hai $y = ax^2 + bx + c$',
          description: 'Tập xác định, bảng biến thiên & đồ thị hình parabol của hàm số bậc hai',
          lessonTitle: 'Bài 1: Khảo sát & Vẽ đồ thị Hàm số Bậc hai',
          summary: 'Nắm vững đỉnh Parabol $I\\left(-\\frac{b}{2a}; -\\frac{\\Delta}{4a}\\right)$ và trục đối xứng $x = -\\frac{b}{2a}$.',
          keyConcepts: ['Parabol', 'Đỉnh I', 'Trục đối xứng', 'Bảng biến thiên'],
          videoUrl: 'https://www.youtube-nocookie.com/embed/jfKfPfyJRdk',
          videoDuration: '18:10',
          contentMarkdown: `## 1. Đồ thị hàm số bậc hai $y = ax^2 + bx + c$ ($a \\neq 0$)
- Đồ thị là một đường Parabol có:
  - **Đỉnh**: $I\\left(-\\frac{b}{2a}; -\\frac{\\Delta}{4a}\\right)$.
  - **Trục đối xứng**: Đường thẳng $x = -\\frac{b}{2a}$.
  - **Bề lõm**: Quay lên trên nếu $a > 0$, quay xuống dưới nếu $a < 0$.`
        },
        {
          title: 'Chương 4: Hệ Thức Lượng Trong Tam Giác',
          description: 'Định lý Côsin, Định lý Sin & các công thức tính diện tích tam giác',
          lessonTitle: 'Bài 1: Định lý Côsin & Định lý Sin trong Tam giác',
          summary: 'Công thức $a^2 = b^2 + c^2 - 2bc\\cos A$ và $\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = 2R$.',
          keyConcepts: ['Định lý Côsin', 'Định lý Sin', 'Diện tích tam giác'],
          videoUrl: 'https://www.youtube-nocookie.com/embed/jfKfPfyJRdk',
          videoDuration: '15:50',
          contentMarkdown: `## 1. Định lý Côsin
$$a^2 = b^2 + c^2 - 2bc\\cos A$$
$$\\cos A = \\frac{b^2 + c^2 - a^2}{2bc}$$

## 2. Định lý Sin
$$\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C} = 2R$$

## 3. Công thức diện tích tam giác
$$S = \\frac{1}{2}ab\\sin C = \\sqrt{p(p-a)(p-b)(p-c)}$$`
        },
        {
          title: 'Chương 5: Phương Pháp Tọa Độ Trong Mặt Phẳng Oxy',
          description: 'Phương trình tham số, tổng quát của đường thẳng & phương trình đường tròn',
          lessonTitle: 'Bài 1: Phương trình Đường thẳng & Đường tròn trong mặt phẳng Oxy',
          summary: 'Viết phương trình đường thẳng qua điểm có VTPT $\\vec{n}=(a,b)$ và phương trình đường tròn $(x-a)^2 + (y-b)^2 = R^2$.',
          keyConcepts: ['Vectơ pháp tuyến', 'Phương trình tổng quát', 'Đường tròn'],
          videoUrl: 'https://www.youtube-nocookie.com/embed/jfKfPfyJRdk',
          videoDuration: '17:30',
          contentMarkdown: `## 1. Phương trình tổng quát của đường thẳng
- Đường thẳng $d$ đi qua $M(x_0, y_0)$ nhận $\\vec{n} = (a, b)$ làm VTPT có phương trình:
$$a(x - x_0) + b(y - y_0) = 0$$

## 2. Phương trình đường tròn
- Đường tròn tâm $I(a, b)$, bán kính $R$:
$$(x - a)^2 + (y - b)^2 = R^2$$`
        }
      ];
    } else if (grade === 11) {
      return [
        {
          title: 'Chương 1: Hàm Số & Phương Trình Lượng Giác',
          description: 'Tập xác định, tính tuần hoàn của $\\sin x, \\cos x, \\tan x$ và phương trình cơ bản',
          lessonTitle: 'Bài 1: Hàm số lượng giác & Phương trình lượng giác cơ bản',
          summary: 'Giải phương trình $\\sin x = m, \\cos x = m$ và tìm chu kỳ hàm số.',
          keyConcepts: ['Lượng giác', '$\\sin x = m$', '$\\cos x = m$', 'Chu kỳ $2\\pi$'],
          videoUrl: 'https://www.youtube-nocookie.com/embed/jfKfPfyJRdk',
          videoDuration: '17:00',
          contentMarkdown: `## 1. Tập xác định & Chu kỳ
- $y = \\sin x, y = \\cos x$: Xác định trên $\\mathbb{R}$, chu kỳ $T = 2\\pi$.
- $y = \\tan x$: Xác định khi $x \\neq \\frac{\\pi}{2} + k\\pi$, chu kỳ $T = \\pi$.

## 2. Phương trình lượng giác cơ bản
- $\\sin x = \\sin \\alpha \\Leftrightarrow \\left[\\begin{array}{l} x = \\alpha + k2\\pi \\\\ x = \\pi - \\alpha + k2\\pi \\end{array}\\right.$
- $\\cos x = \\cos \\alpha \\Leftrightarrow x = \\pm \\alpha + k2\\pi$.`
        },
        {
          title: 'Chương 2: Dãy Số, Cấp Số Cộng & Cấp Số Nhân',
          description: 'Số hạng tổng quát $u_n$, công sai $d$, công bội $q$ và tổng $S_n$',
          lessonTitle: 'Bài 1: Công thức Cấp số cộng & Cấp số nhân',
          summary: 'Công thức $u_n = u_1 + (n-1)d$ và $v_n = v_1 \\cdot q^{n-1}$.',
          keyConcepts: ['Dãy số', 'Cấp số cộng', 'Cấp số nhân', 'Công sai d'],
          videoUrl: 'https://www.youtube-nocookie.com/embed/jfKfPfyJRdk',
          videoDuration: '15:40',
          contentMarkdown: `## 1. Cấp số cộng (CSC)
- Số hạng tổng quát: $u_n = u_1 + (n-1)d$.
- Tổng $n$ số hạng đầu: $S_n = \\frac{n(u_1 + u_n)}{2}$.

## 2. Cấp số nhân (CSN)
- Số hạng tổng quát: $v_n = v_1 \\cdot q^{n-1}$.
- Tổng $n$ số hạng đầu: $S_n = v_1 \\frac{1 - q^n}{1 - q}$ ($q \\neq 1$).`
        },
        {
          title: 'Chương 3: Giới Hạn & Tính Liên Tục',
          description: 'Giới hạn dãy số, giới hạn hàm số $\\lim_{x \\to x_0} f(x)$ & tính liên tục',
          lessonTitle: 'Bài 1: Giới hạn của Hàm số & Hàm số liên tục',
          summary: 'Khử dạng vô định $\\frac{0}{0}, \\frac{\\infty}{\\infty}$ và điều kiện liên tục $\\lim_{x \\to x_0} f(x) = f(x_0)$.',
          keyConcepts: ['Giới hạn', '$\\lim f(x)$', 'Khử dạng vô định', 'Hàm liên tục'],
          videoUrl: 'https://www.youtube-nocookie.com/embed/jfKfPfyJRdk',
          videoDuration: '16:10',
          contentMarkdown: `## 1. Giới hạn hàm số
- $\\lim_{x \\to 2} \\frac{x^2 - 4}{x - 2} = \\lim_{x \\to 2} (x + 2) = 4$.

## 2. Hàm số liên tục tại $x_0$
- Hàm số $f(x)$ liên tục tại $x_0$ khi và chỉ khi:
$$\\lim_{x \\to x_0} f(x) = f(x_0)$$`
        },
        {
          title: 'Chương 4: Đạo Hàm & Tiếp Tuyến',
          description: 'Đạo hàm hàm sơ cấp, quy tắc tính đạo hàm & phương trình tiếp tuyến',
          lessonTitle: 'Bài 1: Quy tắc tính Đạo hàm & Phương trình Tiếp tuyến',
          summary: 'Công thức $(x^n)\' = n x^{n-1}$ và tiếp tuyến $y = f\'(x_0)(x - x_0) + y_0$.',
          keyConcepts: ['Đạo hàm $f\'(x)$', 'Tiếp tuyến', 'Hệ số góc k'],
          videoUrl: 'https://www.youtube-nocookie.com/embed/jfKfPfyJRdk',
          videoDuration: '18:00',
          contentMarkdown: `## 1. Các quy tắc đạo hàm
- $(u \\pm v)\' = u\' \\pm v\'$.
- $(u \\cdot v)\' = u\'v + uv\'$.
- $\\left(\\frac{u}{v}\\right)\' = \\frac{u\'v - uv\'}{v^2}$.

## 2. Phương trình tiếp tuyến tại $M(x_0, y_0)$
$$y = f\'(x_0)(x - x_0) + y_0$$`
        },
        {
          title: 'Chương 5: Quan Hệ Vuông Góc Trong Không Gian',
          description: 'Đường thẳng vuông góc mặt phẳng, góc & khoảng cách trong không gian',
          lessonTitle: 'Bài 1: Đường thẳng vuông góc Mặt phẳng & Khoảng cách',
          summary: 'Điều kiện $d \\perp (P)$ và tính góc giữa đường thẳng và mặt phẳng.',
          keyConcepts: ['Vuông góc', 'Hình học không gian', 'Khoảng cách'],
          videoUrl: 'https://www.youtube-nocookie.com/embed/jfKfPfyJRdk',
          videoDuration: '16:50',
          contentMarkdown: `## 1. Đường thẳng vuông góc mặt phẳng
- Nếu đường thẳng $d$ vuông góc với hai đường thẳng cắt nhau $a, b$ cùng nằm trong mặt phẳng $(P)$ thì $d \\perp (P)$.

## 2. Khoảng cách
- Khoảng cách từ điểm $M$ đến mặt phẳng $(P)$ là độ dài đoạn vuông góc $MH$ hạ từ $M$ xuống $(P)$.`
        }
      ];
    } else {
      return [
        {
          title: 'Chương 1: Ứng Dụng Đạo Hàm Khảo Sát Hàm Số',
          description: 'Tính đơn điệu, cực trị, GTLN-GTNN, tiệm cận & vẽ đồ thị hàm số',
          lessonTitle: 'Bài 1: Tính đơn điệu, Cực trị & Tiệm cận đồ thị hàm số',
          summary: 'Khảo sát $f\'(x) > 0$ (đồng biến), $f\'(x) < 0$ (nghịch biến) và tìm cực trị.',
          keyConcepts: ['Đồng biến', 'Nghịch biến', 'Cực trị', 'Tiệm cận'],
          videoUrl: 'https://www.youtube-nocookie.com/embed/jfKfPfyJRdk',
          videoDuration: '19:20',
          contentMarkdown: `## 1. Tính đơn điệu hàm số
- Nếu $f\'(x) > 0, \\forall x \\in (a, b)$ thì hàm số đồng biến trên $(a, b)$.
- Nếu $f\'(x) < 0, \\forall x \\in (a, b)$ thì hàm số nghịch biến trên $(a, b)$.

## 2. Điều kiện cực trị
- Nếu $f\'(x)$ đổi dấu từ dương sang âm khi qua $x_0$ thì $x_0$ là điểm cực đại.
- Nếu $f\'(x)$ đổi dấu từ âm sang dương khi qua $x_0$ thì $x_0$ là điểm cực tiểu.

## 3. Tiệm cận
- Tiệm cận đứng: $\\lim_{x \\to x_0} f(x) = \\infty \\Rightarrow x = x_0$.
- Tiệm cận ngang: $\\lim_{x \\to \\infty} f(x) = y_0 \\Rightarrow y = y_0$.`
        },
        {
          title: 'Chương 2: Hàm Số Mũ & Logarit',
          description: 'Lũy thừa, Logarit, hàm số mũ $a^x$ & phương trình mũ - logarit',
          lessonTitle: 'Bài 1: Khái niệm Logarit & Giải phương trình Mũ - Logarit',
          summary: 'Công thức $\\log_a b = c \\Leftrightarrow a^c = b$ và các tính chất biến đổi.',
          keyConcepts: ['Lũy thừa', 'Logarit $\\log_a b$', 'Phương trình mũ'],
          videoUrl: 'https://www.youtube-nocookie.com/embed/jfKfPfyJRdk',
          videoDuration: '18:10',
          contentMarkdown: `## 1. Định nghĩa Logarit ($0 < a \\neq 1, b > 0$)
$$\\log_a b = c \\Leftrightarrow a^c = b$$

## 2. Công thức logarit quan trọng
- $\\log_a (x \\cdot y) = \\log_a x + \\log_a y$.
- $\\log_a \\left(\\frac{x}{y}\\right) = \\log_a x - \\log_a y$.
- $\\log_a (x^k) = k \\log_a x$.`
        },
        {
          title: 'Chương 3: Nguyên Hàm, Tích Phân & Ứng Dụng',
          description: 'Nguyên hàm, tích phân xác định & ứng dụng tính diện tích, thể tích tròn xoay',
          lessonTitle: 'Bài 1: Nguyên hàm, Tích phân & Tính diện tích hình phẳng',
          summary: 'Công thức $\\int f(x)dx = F(x) + C$ và $S = \\int_a^b |f(x)|dx$.',
          keyConcepts: ['Nguyên hàm', 'Tích phân $\\int_a^b$', 'Diện tích hình phẳng'],
          videoUrl: 'https://www.youtube-nocookie.com/embed/jfKfPfyJRdk',
          videoDuration: '17:40',
          contentMarkdown: `## 1. Nguyên hàm
- $\\int x^n dx = \\frac{x^{n+1}}{n+1} + C$ ($n \\neq -1$).
- $\\int \\frac{1}{x} dx = \\ln|x| + C$.
- $\\int e^x dx = e^x + C$.

## 2. Tích phân Newton - Leibniz
$$\\int_a^b f(x) dx = F(b) - F(a)$$`
        },
        {
          title: 'Chương 4: Số Phức',
          description: 'Số phức $z = a + bi$, môđun, tập hợp điểm & phương trình bậc hai số phức',
          lessonTitle: 'Bài 1: Khái niệm Số phức & Các phép toán số phức',
          summary: 'Số phức $z = a + bi$ ($i^2 = -1$), môđun $|z| = \\sqrt{a^2 + b^2}$.',
          keyConcepts: ['Số phức $z=a+bi$', 'Môđun $|z|$', 'Số phức liên hợp'],
          videoUrl: 'https://www.youtube-nocookie.com/embed/jfKfPfyJRdk',
          videoDuration: '16:00',
          contentMarkdown: `## 1. Định nghĩa số phức
- Dạng đại số: $z = a + bi$ ($a, b \\in \\mathbb{R}$, $i^2 = -1$).
- **Phần thực**: $a$, **Phần ảo**: $b$.
- **Môđun**: $|z| = \\sqrt{a^2 + b^2}$.
- **Số phức liên hợp**: $\\overline{z} = a - bi$.`
        },
        {
          title: 'Chương 5: Phương Pháp Tọa Độ Oxyz Trong Không Gian',
          description: 'Tọa độ vectơ, phương trình mặt phẳng $(P)$ & phương trình đường thẳng $d$',
          lessonTitle: 'Bài 1: Phương trình Mặt phẳng & Đường thẳng trong không gian Oxyz',
          summary: 'Mặt phẳng qua $M(x_0,y_0,z_0)$ VTPT $\\vec{n}=(A,B,C)$ có phương trình $A(x-x_0)+B(y-y_0)+C(z-z_0)=0$.',
          keyConcepts: ['Tọa độ Oxyz', 'Mặt phẳng', 'Đường thẳng', 'Mặt cầu'],
          videoUrl: 'https://www.youtube-nocookie.com/embed/jfKfPfyJRdk',
          videoDuration: '18:50',
          contentMarkdown: `## 1. Phương trình mặt phẳng $(P)$
$$A(x - x_0) + B(y - y_0) + C(z - z_0) = 0$$

## 2. Phương trình đường thẳng $d$
- Dạng chính tắc: $\\frac{x - x_0}{a} = \\frac{y - y_0}{b} = \\frac{z - z_0}{c}$.`
        }
      ];
    }
  } else if (code === 'physics') {
    if (grade === 10) {
      return [
        {
          title: 'Chương 1: Mô Tả Chuyển Động',
          description: 'Độ dịch chuyển, vận tốc, gia tốc & chuyển động thẳng biến đổi đều',
          lessonTitle: 'Bài 1: Chuyển động thẳng biến đổi đều & Gia tốc',
          summary: 'Công thức $v = v_0 + at$ và $s = v_0 t + \\frac{1}{2}a t^2$.',
          keyConcepts: ['Gia tốc a', 'Vận tốc v', 'Quãng đường s'],
          videoUrl: 'https://www.youtube.com/embed/L136S1kO-aY',
          videoDuration: '15:30',
          contentMarkdown: `## 1. Chuyển động thẳng biến đổi đều
- **Gia tốc**: $a = \\frac{v - v_0}{t}$.
- **Vận tốc**: $v = v_0 + at$.
- **Quãng đường**: $s = v_0 t + \\frac{1}{2}a t^2$.
- **Công thức liên hệ**: $v^2 - v_0^2 = 2as$.`
        },
        {
          title: 'Chương 2: Các Lực Trong Thực Tế',
          description: '3 Định luật Newton, lực hấp dẫn, lực đàn hồi & lực ma sát',
          lessonTitle: 'Bài 1: 3 Định luật Newton & Các lực cơ học',
          summary: 'Định luật II Newton $\\vec{F} = m\\vec{a}$ và lực ma sát $F_{ms} = \\mu N$.',
          keyConcepts: ['Định luật Newton', 'Lực hấp dẫn', 'Lực ma sát'],
          videoUrl: 'https://www.youtube.com/embed/L136S1kO-aY',
          videoDuration: '16:40',
          contentMarkdown: `## 1. Định luật II Newton
$$\\vec{F} = m\\vec{a}$$

## 2. Lực ma sát trượt
$$F_{ms} = \\mu N$$`
        },
        {
          title: 'Chương 3: Năng Lượng, Công & Công Suất',
          description: 'Công cơ học $A = F s \\cos\\alpha$, công suất $P$, động năng & thế năng',
          lessonTitle: 'Bài 1: Công cơ học, Thế năng & Bảo toàn cơ năng',
          summary: 'Định luật bảo toàn cơ năng $W = W_đ + W_t = \\text{const}$.',
          keyConcepts: ['Công A', 'Công suất P', 'Động năng', 'Thế năng'],
          videoUrl: 'https://www.youtube.com/embed/L136S1kO-aY',
          videoDuration: '14:50',
          contentMarkdown: `## 1. Công cơ học
$$A = F \\cdot s \\cdot \\cos\\alpha$$

## 2. Cơ năng
$$W = W_đ + W_t = \\frac{1}{2}m v^2 + mgh$$`
        },
        {
          title: 'Chương 4: Động Lượng & Va Chạm',
          description: 'Khái niệm động lượng $\\vec{p} = m\\vec{v}$ & định luật bảo toàn động lượng',
          lessonTitle: 'Bài 1: Động lượng & Định luật bảo toàn động lượng',
          summary: 'Trong hệ kín, tổng động lượng trước va chạm bằng tổng động lượng sau va chạm.',
          keyConcepts: ['Động lượng p', 'Hệ kín', 'Va chạm'],
          videoUrl: 'https://www.youtube.com/embed/L136S1kO-aY',
          videoDuration: '15:10',
          contentMarkdown: `## 1. Động lượng
$$\\vec{p} = m\\vec{v}$$

## 2. Định luật bảo toàn động lượng
$$\\vec{p}_1 + \\vec{p}_2 = \\vec{p}_1\' + \\vec{p}_2\'$$`
        },
        {
          title: 'Chương 5: Momen Lực & Cân Bằng Vật Rắn',
          description: 'Momen lực $M = F \\cdot d$ & quy tắc momen lực cho vật quay',
          lessonTitle: 'Bài 1: Momen lực & Cân bằng vật rắn có trục quay cố định',
          summary: 'Tổng các momen lực làm vật quay theo chiều kim đồng hồ bằng tổng các momen lực làm vật quay ngược chiều.',
          keyConcepts: ['Momen lực M', 'Cánh tay đòn d', 'Cân bằng'],
          videoUrl: 'https://www.youtube.com/embed/L136S1kO-aY',
          videoDuration: '16:00',
          contentMarkdown: `## 1. Momen lực
$$M = F \\cdot d$$`
        }
      ];
    } else if (grade === 11) {
      return [
        {
          title: 'Chương 1: Dao Động Điều Hòa',
          description: 'Phương trình dao động $x = A\\cos(\\omega t + \\varphi)$, con lắc lò xo & con lắc đơn',
          lessonTitle: 'Bài 1: Phương trình Dao động điều hòa & Con lắc lò xo',
          summary: 'Tần số góc $\\omega = \\sqrt{k/m}$, chu kỳ $T = 2\\pi \\sqrt{m/k}$.',
          keyConcepts: ['Biên độ A', 'Tần số góc $\\omega$', 'Chu kỳ T'],
          videoUrl: 'https://www.youtube.com/embed/L136S1kO-aY',
          videoDuration: '17:20',
          contentMarkdown: `## 1. Phương trình dao động
$$x = A \\cos(\\omega t + \\varphi)$$

## 2. Con lắc lò xo
$$T = 2\\pi \\sqrt{\\frac{m}{k}}$$`
        },
        {
          title: 'Chương 2: Sóng Cơ & Sự Truyền Sóng',
          description: 'Bước sóng $\\lambda = v T$, phương trình sóng, giao thoa sóng & sóng dừng',
          lessonTitle: 'Bài 1: Bước sóng & Hiện tượng Giao thoa sóng cơ',
          summary: 'Điều kiện cực đại giao thoa $d_2 - d_1 = k \\lambda$.',
          keyConcepts: ['Bước sóng $\\lambda$', 'Giao thoa', 'Sóng dừng'],
          videoUrl: 'https://www.youtube.com/embed/L136S1kO-aY',
          videoDuration: '16:30',
          contentMarkdown: `## 1. Bước sóng
$$\\lambda = v \\cdot T = \\frac{v}{f}$$

## 2. Cực đại giao thoa
$$d_2 - d_1 = k \\lambda \\quad (k \\in \\mathbb{Z})$$`
        },
        {
          title: 'Chương 3: Điện Trường & Tụ Điện',
          description: 'Định luật Coulomb, cường độ điện trường $E$ & điện dung tụ điện $C = Q/U$',
          lessonTitle: 'Bài 1: Cường độ Điện trường & Tụ điện',
          summary: 'Lực tương tác Coulomb $F = k \\frac{|q_1 q_2|}{r^2}$ và công thức tụ điện.',
          keyConcepts: ['Điện trường E', 'Tụ điện C', 'Coulomb'],
          videoUrl: 'https://www.youtube.com/embed/L136S1kO-aY',
          videoDuration: '15:40',
          contentMarkdown: `## 1. Cường độ điện trường
$$E = \\frac{F}{|q|}$$

## 2. Điện dung tụ điện
$$C = \\frac{Q}{U}$$`
        },
        {
          title: 'Chương 4: Dòng Điện Không Đổi',
          description: 'Cường độ dòng điện $I$, định luật Ohm cho toàn mạch $I = \\frac{E}{R + r}$',
          lessonTitle: 'Bài 1: Định luật Ohm cho toàn mạch & Công suất điện',
          summary: 'Suất điện động $E$ và công suất tỏa nhiệt $P = R I^2$.',
          keyConcepts: ['Định luật Ohm', 'Suất điện động', 'Công suất P'],
          videoUrl: 'https://www.youtube.com/embed/L136S1kO-aY',
          videoDuration: '16:10',
          contentMarkdown: `## 1. Định luật Ohm toàn mạch
$$I = \\frac{E}{R + r}$$`
        },
        {
          title: 'Chương 5: Từ Trường & Cảm Ứng Điện Từ',
          description: 'Lực từ, lực Lorentz, từ thông $\\Phi$ & suất điện động cảm ứng',
          lessonTitle: 'Bài 1: Suất điện động Cảm ứng & Định luật Faraday',
          summary: 'Suất điện động cảm ứng $e_c = -\\frac{\\Delta \\Phi}{\\Delta t}$.',
          keyConcepts: ['Từ trường B', 'Từ thông $\\Phi$', 'Cảm ứng điện từ'],
          videoUrl: 'https://www.youtube.com/embed/L136S1kO-aY',
          videoDuration: '17:00',
          contentMarkdown: `## 1. Từ thông
$$\\Phi = B \\cdot S \\cdot \\cos\\alpha$$`
        }
      ];
    } else {
      return [
        {
          title: 'Chương 1: Dòng Điện Xoay Chiều',
          description: 'Cảm kháng $Z_L$, dung kháng $Z_C$, tổng trở $Z$ & cộng hưởng điện',
          lessonTitle: 'Bài 1: Mạch điện xoay chiều RLC nối tiếp & Cộng hưởng điện',
          summary: 'Công thức $Z = \\sqrt{R^2 + (Z_L - Z_C)^2}$ và cộng hưởng $Z_L = Z_C$.',
          keyConcepts: ['Dòng xoay chiều', 'Tổng trở Z', 'Cộng hưởng điện'],
          videoUrl: 'https://www.youtube.com/embed/L136S1kO-aY',
          videoDuration: '18:40',
          contentMarkdown: `## 1. Cảm kháng & Dung kháng
- $Z_L = \\omega L$.
- $Z_C = \\frac{1}{\\omega C}$.

## 2. Tổng trở mạch RLC nối tiếp
$$Z = \\sqrt{R^2 + (Z_L - Z_C)^2}$$`
        },
        {
          title: 'Chương 2: Sóng Điện Từ & Mạch Dao Động LC',
          description: 'Mạch dao động LC, tần số $f = \\frac{1}{2\\pi\\sqrt{LC}}$ & thang sóng điện từ',
          lessonTitle: 'Bài 1: Mạch dao động LC & Thang sóng điện từ',
          summary: 'Tần số riêng của mạch LC và ứng dụng truyền thông tin không dây.',
          keyConcepts: ['Mạch LC', 'Tần số f', 'Sóng điện từ'],
          videoUrl: 'https://www.youtube.com/embed/L136S1kO-aY',
          videoDuration: '16:20',
          contentMarkdown: `## 1. Tần số mạch LC
$$f = \\frac{1}{2\\pi \\sqrt{LC}}$$`
        },
        {
          title: 'Chương 3: Sóng Ánh Sáng & Giao Thoa Ánh Sáng',
          description: 'Hiện tượng tán sắc ánh sáng, giao thoa Y-âng & khoảng vân $i = \\frac{\\lambda D}{a}$',
          lessonTitle: 'Bài 1: Giao thoa ánh sáng đơn sắc & Khoảng vân',
          summary: 'Vị trí vân sáng $x_s = k i$ và vị trí vân tối $x_t = (k + 0.5)i$.',
          keyConcepts: ['Khoảng vân i', 'Tán sắc', 'Giao thoa Y-âng'],
          videoUrl: 'https://www.youtube.com/embed/L136S1kO-aY',
          videoDuration: '17:10',
          contentMarkdown: `## 1. Khoảng vân
$$i = \\frac{\\lambda D}{a}$$`
        },
        {
          title: 'Chương 4: Lượng Tử Ánh Sáng',
          description: 'Hiện tượng quang điện ngoài, thuyết lượng tử $E = h f$ & mẫu nguyên tử Bo',
          lessonTitle: 'Bài 1: Hiện tượng Quang điện & Mẫu nguyên tử Bo',
          summary: 'Bán kính quỹ đạo dừng $r_n = n^2 r_0$ và năng lượng photon.',
          keyConcepts: ['Lượng tử $E=hf$', 'Quang điện', 'Mẫu nguyên tử Bo'],
          videoUrl: 'https://www.youtube.com/embed/L136S1kO-aY',
          videoDuration: '16:50',
          contentMarkdown: `## 1. Lượng tử năng lượng
$$E = h f = \\frac{h c}{\\lambda}$$`
        },
        {
          title: 'Chương 5: Hạt Nhân Nguyên Tử & Phóng Xạ',
          description: 'Cấu tạo hạt nhân, năng lượng liên kết & định luật phân rã phóng xạ',
          lessonTitle: 'Bài 1: Năng lượng liên kết Hạt nhân & Phóng xạ',
          summary: 'Định luật phóng xạ $N(t) = N_0 \\cdot 2^{-t/T}$.',
          keyConcepts: ['Hạt nhân', 'Năng lượng liên kết', 'Phóng xạ T'],
          videoUrl: 'https://www.youtube.com/embed/L136S1kO-aY',
          videoDuration: '17:50',
          contentMarkdown: `## 1. Định luật phân rã phóng xạ
$$N(t) = N_0 \\cdot 2^{-\\frac{t}{T}}$$`
        }
      ];
    }
  } else if (code === 'chemistry') {
    if (grade === 10) {
      return [
        {
          title: 'Chương 1: Cấu Tạo Nguyên Tử',
          description: 'Thành phần nguyên tử, hạt proton/neutron/electron & cấu hình electron',
          lessonTitle: 'Bài 1: Thành phần nguyên tử & Cấu hình Electron',
          summary: 'Số hiệu nguyên tử $Z = P = E$ và thứ tự mức năng lượng $1s 2s 2p 3s 3p...$',
          keyConcepts: ['Proton', 'Electron', 'Cấu hình e', 'Lớp vỏ'],
          videoUrl: 'https://www.youtube.com/embed/0gLp0W_2Zg0',
          videoDuration: '16:10',
          contentMarkdown: `## 1. Thành phần nguyên tử
- **Hạt nhân**: Proton ($p, +$) và Neutron ($n, 0$).
- **Vỏ nguyên tử**: Electron ($e, -$).
- **Số khối**: $A = Z + N$.

## 2. Thứ tự mức năng lượng
$$1s\\ 2s\\ 2p\\ 3s\\ 3p\\ 4s\\ 3d\\ 4p...$$`
        },
        {
          title: 'Chương 2: Bảng Tuần Hoàn Nguyên Tố',
          description: 'Nguyên tắc sắp xếp, chu kỳ, nhóm & quy luật biến đổi tính chất',
          lessonTitle: 'Bài 1: Quy luật biến đổi tính chất trong Bảng tuần hoàn',
          summary: 'Tính kim loại, phi kim, bán kính nguyên tử và độ âm điện.',
          keyConcepts: ['Bảng tuần hoàn', 'Chu kỳ', 'Nhóm nguyên tố', 'Độ âm điện'],
          videoUrl: 'https://www.youtube.com/embed/0gLp0W_2Zg0',
          videoDuration: '15:20',
          contentMarkdown: `## 1. Quy luật biến đổi trong một chu kỳ (trái $\\rightarrow$ phải)
- Bán kính nguyên tử giảm dần.
- Độ âm điện tăng dần.
- Tính phi kim tăng dần, tính kim loại giảm dần.`
        },
        {
          title: 'Chương 3: Liên Kết Hóa Học',
          description: 'Liên kết ion, liên kết cộng hóa trị có cực & không cực',
          lessonTitle: 'Bài 1: Liên kết Ion & Liên kết Cộng hóa trị',
          summary: 'Sự cho nhận electron trong liên kết ion và dùng chung electron.',
          keyConcepts: ['Liên kết Ion', 'Liên kết Cộng hóa trị', 'Cực'],
          videoUrl: 'https://www.youtube.com/embed/0gLp0W_2Zg0',
          videoDuration: '14:40',
          contentMarkdown: `## 1. Liên kết ion
- Hình thành do lực hút tĩnh điện giữa ion dương (cation) và ion âm (anion).`
        },
        {
          title: 'Chương 4: Phản Ứng Oxi Hóa - Khử',
          description: 'Xác định số oxi hóa, chất khử, chất oxi hóa & thăng bằng electron',
          lessonTitle: 'Bài 1: Cân bằng phản ứng Oxi hóa - Khử theo phương pháp thăng bằng electron',
          summary: 'Chất khử cho e (oxi hóa), chất oxi hóa nhận e (khử).',
          keyConcepts: ['Số oxi hóa', 'Chất khử', 'Chất oxi hóa', 'Thăng bằng e'],
          videoUrl: 'https://www.youtube.com/embed/0gLp0W_2Zg0',
          videoDuration: '17:00',
          contentMarkdown: `## 1. Quy tắc thăng bằng e
$$\\text{Tổng e cho} = \\text{Tổng e nhận}$$`
        },
        {
          title: 'Chương 5: Tốc Độ Phản Ứng & Cân Bằng',
          description: 'Các yếu tố ảnh hưởng tốc độ phản ứng & nguyên lý chuyển dịch cân bằng Le Chatelier',
          lessonTitle: 'Bài 1: Tốc độ phản ứng & Nguyên lý Le Chatelier',
          summary: 'Ảnh hưởng của nồng độ, nhiệt độ, áp suất và chất tác dụng.',
          keyConcepts: ['Tốc độ phản ứng', 'Cân bằng hóa học', 'Le Chatelier'],
          videoUrl: 'https://www.youtube.com/embed/0gLp0W_2Zg0',
          videoDuration: '16:30',
          contentMarkdown: `## 1. Nguyên lý Le Chatelier
- Khi một hệ đang ở trạng thái cân bằng chịu một tác động từ bên ngoài (nồng độ, nhiệt độ, áp suất) thì cân bằng sẽ chuyển dịch theo chiều làm giảm tác động đó.`
        }
      ];
    } else if (grade === 11) {
      return [
        {
          title: 'Chương 1: Cân Bằng Hóa Học & Sự Điện Li',
          description: 'Axit, Bazo, Muối, thuyết Brønsted-Lowry & chỉ số pH dung dịch',
          lessonTitle: 'Bài 1: Sự Điện li & Tính chỉ số pH của dung dịch',
          summary: 'Khái niệm $\\text{pH} = -\\log[H^+]$ và chất điện li mạnh/yếu.',
          keyConcepts: ['Sự điện li', 'Dung dịch pH', 'Axit - Bazo'],
          videoUrl: 'https://www.youtube.com/embed/0gLp0W_2Zg0',
          videoDuration: '16:50',
          contentMarkdown: `## 1. Chỉ số pH
$$\\text{pH} = -\\log[H^+]$$
- $\\text{pH} < 7$: Môi trường axit.
- $\\text{pH} = 7$: Môi trường trung tính.
- $\\text{pH} > 7$: Môi trường bazo.`
        },
        {
          title: 'Chương 2: Nitơ & Photpho',
          description: 'Tính chất $N_2, NH_3, HNO_3$, $P, H_3PO_4$ & Phân bón hóa học',
          lessonTitle: 'Bài 1: Tính chất Axit Nitric $HNO_3$ & Amoniac $NH_3$',
          summary: 'Tính oxi hóa mạnh của $HNO_3$ đặc/loãng và tính bazo yếu của $NH_3$.',
          keyConcepts: ['Nitơ $N_2$', 'Axit Nitric $HNO_3$', 'Amoniac $NH_3$'],
          videoUrl: 'https://www.youtube.com/embed/0gLp0W_2Zg0',
          videoDuration: '17:10',
          contentMarkdown: `## 1. Axit Nitric $HNO_3$
- Có tính oxi hóa rất mạnh, oxi hóa hầu hết kim loại (trừ Au, Pt) lên số oxi hóa cao nhất.`
        },
        {
          title: 'Chương 3: Cacbon & Silic',
          description: 'Đơn chất Cacbon, tính chất $CO, CO_2, H_2CO_3$ & vật liệu silicat',
          lessonTitle: 'Bài 1: Tính chất $CO_2$ & Hợp chất của Cacbon',
          summary: 'Phản ứng của $CO_2$ với dung dịch kiềm $NaOH, Ca(OH)_2$.',
          keyConcepts: ['Cacbon C', 'Khí $CO_2$', 'Muối Carbonate'],
          videoUrl: 'https://www.youtube.com/embed/0gLp0W_2Zg0',
          videoDuration: '15:40',
          contentMarkdown: `## 1. Khí $CO_2$
- Là oxide acid, tác dụng với kiềm tạo muối $HCO_3^-$ hoặc $CO_3^{2-}$.`
        },
        {
          title: 'Chương 4: Đại Cương Hóa Hữu Cơ',
          description: 'Công thức phân tử, công thức cấu tạo & thuyết cấu tạo hóa học hữu cơ',
          lessonTitle: 'Bài 1: Lập Công thức phân tử & Đồng phân Hợp chất Hữu cơ',
          summary: 'Tìm công thức đơn giản nhất từ phần trăm khối lượng các nguyên tố C, H, O, N.',
          keyConcepts: ['Hóa hữu cơ', 'Công thức phân tử', 'Đồng phân'],
          videoUrl: 'https://www.youtube.com/embed/0gLp0W_2Zg0',
          videoDuration: '16:00',
          contentMarkdown: `## 1. Công thức phân tử
- Tỷ lệ số nguyên tử $n_C : n_H : n_O = \\frac{\\%C}{12} : \\frac{\\%H}{1} : \\frac{\\%O}{16}$.`
        },
        {
          title: 'Chương 5: Hydrocarbon',
          description: 'Tính chất Alkane, Alkene, Alkyne & Benzene',
          lessonTitle: 'Bài 1: Tính chất Alkene & Alkyne',
          summary: 'Phản ứng cộng $Br_2, H_2, H_2O$ của hydrocarbon không no.',
          keyConcepts: ['Alkane', 'Alkene $C_nH_{2n}$', 'Alkyne', 'Benzene'],
          videoUrl: 'https://www.youtube.com/embed/0gLp0W_2Zg0',
          videoDuration: '17:30',
          contentMarkdown: `## 1. Alkene ($C_n H_{2n}, n \\ge 2$)
- Có liên kết đôi $C=C$, dễ tham gia phản ứng cộng dung dịch Brom làm mất màu tím/nâu đỏ.`
        }
      ];
    } else {
      return [
        {
          title: 'Chương 1: Ester & Lipit',
          description: 'Khái niệm Ester, phản ứng xà phòng hóa & tính chất Chất béo',
          lessonTitle: 'Bài 1: Ester & Phản ứng Xà phòng hóa Lipit',
          summary: 'Phản ứng thủy phân ester trong môi trường axit và môi trường kiềm (Xà phòng hóa).',
          keyConcepts: ['Ester $RCOOR\'$', 'Lipit', 'Xà phòng hóa'],
          videoUrl: 'https://www.youtube.com/embed/0gLp0W_2Zg0',
          videoDuration: '18:30',
          contentMarkdown: `## 1. Phản ứng xà phòng hóa
$$RCOOR\' + NaOH \\xrightarrow{t^o} RCOONa + R\'OH$$`
        },
        {
          title: 'Chương 2: Carbohydrate',
          description: 'Cấu tạo & tính chất của Glucose, Fructose, Saccharose, Tinh bột & Cellulose',
          lessonTitle: 'Bài 1: Tính chất Glucose & Tinh bột',
          summary: 'Phản ứng tráng bạc của Glucose và phản ứng màu của Tinh bột với Iodine.',
          keyConcepts: ['Glucose', 'Saccharose', 'Tinh bột', 'Cellulose'],
          videoUrl: 'https://www.youtube.com/embed/0gLp0W_2Zg0',
          videoDuration: '17:20',
          contentMarkdown: `## 1. Glucose ($C_6 H_{12} O_6$)
- Dạng mạch hở có 5 nhóm $-OH$ và 1 nhóm $-CHO$.
- Tham gia phản ứng tráng bạc với $AgNO_3 / NH_3$.`
        },
        {
          title: 'Chương 3: Amine, Amino Acid & Protein',
          description: 'Tính chất Methylamine, Aniline, Glycine, Alanine, Peptide & Protein',
          lessonTitle: 'Bài 1: Amine & Amino Acid',
          summary: 'Tính bazo của Amine và tính lưỡng tính của Amino Acid.',
          keyConcepts: ['Amine', 'Amino acid', 'Peptide', 'Lưỡng tính'],
          videoUrl: 'https://www.youtube.com/embed/0gLp0W_2Zg0',
          videoDuration: '18:00',
          contentMarkdown: `## 1. Amino acid
- Chứa đồng thời nhóm carboxyl ($-COOH$) và nhóm amino ($-NH_2$). Có tính chất lưỡng tính.`
        },
        {
          title: 'Chương 4: Polymer & Vật Liệu Polymer',
          description: 'Phản ứng trùng hợp, trùng ngưng, chất dẻo PE/PVC & Tơ Nilon-6,6',
          lessonTitle: 'Bài 1: Phân loại & Phản ứng điều chế Polymer',
          summary: 'Phản ứng trùng hợp alkene và phản ứng trùng ngưng tạo tơ nilon.',
          keyConcepts: ['Polymer', 'Trùng hợp', 'Trùng ngưng', 'Tơ nilon'],
          videoUrl: 'https://www.youtube.com/embed/0gLp0W_2Zg0',
          videoDuration: '16:40',
          contentMarkdown: `## 1. Trùng hợp & Trùng ngưng
- **Trùng hợp**: Quá trình kết hợp nhiều monomer có liên kết bội hoặc vòng kém bền thành polymer.`
        },
        {
          title: 'Chương 5: Đại Cương Kim Loại',
          description: 'Tính chất vật lý, hóa học, dãy điện hóa kim loại & điều chế kim loại',
          lessonTitle: 'Bài 1: Dãy điện hóa Kim loại & Phương pháp Điều chế Kim loại',
          summary: 'Quy tắc Alpha ($\\alpha$) và các phương pháp nhiệt luyện, thủy luyện, điện phân.',
          keyConcepts: ['Kim loại', 'Dãy điện hóa', 'Quy tắc Alpha', 'Điện phân'],
          videoUrl: 'https://www.youtube.com/embed/0gLp0W_2Zg0',
          videoDuration: '19:00',
          contentMarkdown: `## 1. Quy tắc Alpha ($\\alpha$)
- Cation kim loại có tính oxi hóa mạnh hơn sẽ tác dụng với kim loại có tính khử mạnh hơn.`
        }
      ];
    }
  } else {
    // English Curriculum
    if (grade === 10) {
      return [
        {
          title: 'Unit 1: Family Life',
          description: 'Present Simple vs Present Continuous & Household Chores vocabulary',
          lessonTitle: 'Lesson 1: Present Simple vs Present Continuous & Family Roles',
          summary: 'Distinguish habits (Present Simple) from actions happening now (Present Continuous).',
          keyConcepts: ['Present Simple', 'Present Continuous', 'Family Chores'],
          videoUrl: 'https://www.youtube.com/embed/kquGjh9XG0M',
          videoDuration: '15:20',
          contentMarkdown: `## 1. Present Simple vs Present Continuous
- **Present Simple**: Routine actions, habits, facts. (*She cleans the house every day.*)
- **Present Continuous**: Actions happening right now. (*She is cleaning the kitchen now.*)`
        },
        {
          title: 'Unit 2: Humans and the Environment',
          description: 'Future with *Will* and *Be going to* & Green Living habits',
          lessonTitle: 'Lesson 1: Future with Will & Be Going To',
          summary: 'Use *Will* for spontaneous decisions and *Be going to* for pre-planned actions.',
          keyConcepts: ['Will vs Be Going To', 'Environment', 'Eco-friendly'],
          videoUrl: 'https://www.youtube.com/embed/kquGjh9XG0M',
          videoDuration: '14:50',
          contentMarkdown: `## 1. Will vs Be Going To
- **Will**: Spontaneous decisions, promises. (*I will help you with the bags.*)
- **Be going to**: Intentions, plans made before speaking. (*We are going to plant trees tomorrow.*)`
        },
        {
          title: 'Unit 3: Music',
          description: 'Compound sentences with *and, but, so, or* & Musical Instruments',
          lessonTitle: 'Lesson 1: Compound Sentences & Music Genres',
          summary: 'Connect independent clauses using FANBOYS conjunctions.',
          keyConcepts: ['Compound Sentences', 'Conjunctions', 'Music'],
          videoUrl: 'https://www.youtube.com/embed/kquGjh9XG0M',
          videoDuration: '16:00',
          contentMarkdown: `## 1. Compound Sentences
- Joined by coordinating conjunctions (*and, but, so, or, for, nor, yet*).`
        },
        {
          title: 'Unit 4: For a Better Community',
          description: 'Past Simple vs Past Continuous with *When / While*',
          lessonTitle: 'Lesson 1: Past Simple vs Past Continuous in Community Work',
          summary: 'Interrupting action (Past Simple) during an ongoing background action (Past Continuous).',
          keyConcepts: ['Past Simple', 'Past Continuous', 'When / While'],
          videoUrl: 'https://www.youtube.com/embed/kquGjh9XG0M',
          videoDuration: '15:40',
          contentMarkdown: `## 1. Past Simple with Past Continuous
- *While I was volunteering at the shelter, I met my best friend.*`
        },
        {
          title: 'Unit 5: Inventions',
          description: 'Present Perfect with *for / since* & Technological Inventions',
          lessonTitle: 'Lesson 1: Present Perfect Tense & Tech Gadgets',
          summary: 'Describe actions that started in the past and continue to the present.',
          keyConcepts: ['Present Perfect', 'For / Since', 'Inventions'],
          videoUrl: 'https://www.youtube.com/embed/kquGjh9XG0M',
          videoDuration: '16:20',
          contentMarkdown: `## 1. Present Perfect Tense
- *S + have/has + V3/ed + for (duration) / since (point in time).*`
        }
      ];
    } else if (grade === 11) {
      return [
        {
          title: 'Unit 1: A Long and Healthy Life',
          description: 'Past Simple vs Present Perfect & Healthy Lifestyle habits',
          lessonTitle: 'Lesson 1: Past Simple vs Present Perfect & Nutrition',
          summary: 'Compare specific past time (Past Simple) with unspecific past time (Present Perfect).',
          keyConcepts: ['Past Simple', 'Present Perfect', 'Healthy Life'],
          videoUrl: 'https://www.youtube.com/embed/kquGjh9XG0M',
          videoDuration: '16:10',
          contentMarkdown: `## 1. Tense Comparison
- Past Simple: *I exercised yesterday.*
- Present Perfect: *I have exercised three times this week.*`
        },
        {
          title: 'Unit 2: The Generation Gap',
          description: 'Modal Verbs: *Must, Have to, Should, Ought to*',
          lessonTitle: 'Lesson 1: Modal Verbs of Obligation & Advice',
          summary: 'Express strong obligation (*must/have to*) versus advice (*should/ought to*).',
          keyConcepts: ['Must', 'Have to', 'Should', 'Generation Gap'],
          videoUrl: 'https://www.youtube.com/embed/kquGjh9XG0M',
          videoDuration: '15:30',
          contentMarkdown: `## 1. Modal Verbs
- **Must / Have to**: Obligation, rule.
- **Should / Ought to**: Recommendation, advice.`
        },
        {
          title: 'Unit 3: Cities of the Future',
          description: 'Stative verbs in continuous forms & Smart City infrastructure',
          lessonTitle: 'Lesson 1: Stative Verbs & Smart Cities',
          summary: 'Understand dynamic vs stative verbs (*think, feel, see, have*).',
          keyConcepts: ['Stative Verbs', 'Smart Cities', 'Future Tech'],
          videoUrl: 'https://www.youtube.com/embed/kquGjh9XG0M',
          videoDuration: '16:50',
          contentMarkdown: `## 1. Stative Verbs
- Verbs describing states rather than actions do not usually take the continuous form.`
        },
        {
          title: 'Unit 4: ASEAN and Viet Nam',
          description: 'Gerunds as subjects and objects & Regional Cooperation',
          lessonTitle: 'Lesson 1: Gerunds (V-ing) as Nouns',
          summary: 'Using V-ing phrases as subjects (*Promoting peace is vital*).',
          keyConcepts: ['Gerunds', 'V-ing', 'ASEAN'],
          videoUrl: 'https://www.youtube.com/embed/kquGjh9XG0M',
          videoDuration: '15:50',
          contentMarkdown: `## 1. Gerunds as Subjects
- *Promoting cultural exchange strengthens relationships among ASEAN countries.*`
        },
        {
          title: 'Unit 5: Global Warming',
          description: 'Participle clauses: *V-ing* and *Having V-ed*',
          lessonTitle: 'Lesson 1: Perfect Participles & Environmental Causes',
          summary: 'Shorten clauses using *Having V-ed* for completed cause actions.',
          keyConcepts: ['Having V-ed', 'Participle clauses', 'Global Warming'],
          videoUrl: 'https://www.youtube.com/embed/kquGjh9XG0M',
          videoDuration: '17:00',
          contentMarkdown: `## 1. Perfect Participle Clauses
- *Having cut down trees, people caused severe erosion.*`
        }
      ];
    } else {
      return [
        {
          title: 'Unit 1: Life Stories',
          description: 'Past Simple vs Past Continuous & Historical Figures',
          lessonTitle: 'Lesson 1: Narrative Tenses & Life Biographies',
          summary: 'Master narrative tenses for telling life stories.',
          keyConcepts: ['Narrative Tenses', 'Biographies', 'Past Simple'],
          videoUrl: 'https://www.youtube.com/embed/kquGjh9XG0M',
          videoDuration: '17:10',
          contentMarkdown: `## 1. Narrative Tenses
- Combining Past Simple, Past Continuous, and Past Perfect to write engaging biographies.`
        },
        {
          title: 'Unit 2: A Green Life',
          description: 'Cleft Sentences: *It is/was... that...*',
          lessonTitle: 'Lesson 1: Cleft Sentences for Emphasis',
          summary: 'Emphasize specific elements of a sentence (*It is solar energy that reduces pollution*).',
          keyConcepts: ['Cleft Sentences', 'Emphasis', 'Green Life'],
          videoUrl: 'https://www.youtube.com/embed/kquGjh9XG0M',
          videoDuration: '16:20',
          contentMarkdown: `## 1. Cleft Sentences
- *It is / was + [emphasized element] + that / who + [rest of sentence].*`
        },
        {
          title: 'Unit 3: Green Living',
          description: 'Reduced Relative Clauses using Participles',
          lessonTitle: 'Lesson 1: Reduced Relative Clauses',
          summary: 'Reduce clauses to Active (*V-ing*) or Passive (*V-ed*) participles.',
          keyConcepts: ['Reduced Relative Clauses', 'Participles', 'Grammar'],
          videoUrl: 'https://www.youtube.com/embed/kquGjh9XG0M',
          videoDuration: '16:40',
          contentMarkdown: `## 1. Reduced Relative Clauses
- Active: *The man (who is) standing there... \\rightarrow The man standing there...*
- Passive: *The building (which was) constructed in 2020... \\rightarrow The building constructed in 2020...*`
        },
        {
          title: 'Unit 4: Urbanisation',
          description: 'Compound Adjectives & City Migration trends',
          lessonTitle: 'Lesson 1: Compound Adjectives & Urban Sprawl',
          summary: 'Form adjectives with numbers, nouns, and participles (*densely-populated*).',
          keyConcepts: ['Compound Adjectives', 'Urbanisation', 'Vocabulary'],
          videoUrl: 'https://www.youtube.com/embed/kquGjh9XG0M',
          videoDuration: '15:50',
          contentMarkdown: `## 1. Compound Adjectives
- *Adverb + Past Participle*: *densely-populated city*.
- *Noun + Present Participle*: *record-breaking growth*.`
        },
        {
          title: 'Unit 5: The World of Work',
          description: 'Phrasal Verbs & Job Application Skills',
          lessonTitle: 'Lesson 1: Essential Phrasal Verbs for Work & Career',
          summary: 'Master key phrasal verbs (*carry out, take over, turn down, look forward to*).',
          keyConcepts: ['Phrasal Verbs', 'Work', 'Interview Skills'],
          videoUrl: 'https://www.youtube.com/embed/kquGjh9XG0M',
          videoDuration: '17:30',
          contentMarkdown: `## 1. Essential Career Phrasal Verbs
- **Carry out**: Conduct, perform a task.
- **Turn down**: Reject an offer or application.
- **Look forward to + V-ing**: Eagerly anticipate.`
        }
      ];
    }
  }
}

// Question Generator per Chapter
function generateChapterQuestions(code: string, grade: number, chapterIndex: number, subjectId: any, chapterId: any, lessonId: any) {
  const list: any[] = [];
  
  for (let i = 1; i <= 6; i++) {
    const qIndex = chapterIndex * 6 + i;
    const difficulty = qIndex <= 10 ? 'easy' : qIndex <= 22 ? 'medium' : 'hard';
    let content = '';
    let options: string[] = [];
    let correctOption = 0;
    let explanation = '';

    if (code === 'math') {
      const a = qIndex * 2, b = qIndex + 3;
      content = `Câu ${qIndex}: Cho nghiệm của phương trình là $x = ${a}$. Giá trị của biểu thức $A = 2x + ${b}$ là:`;
      options = [`A. ${2*a + b}`, `B. ${a + b}`, `C. ${2*a}`, `D. ${b}`];
      correctOption = 0;
      explanation = `Thay x = ${a} vào biểu thức A: 2*(${a}) + ${b} = ${2*a + b}.`;
    } else if (code === 'physics') {
      const v = qIndex * 3, t = 2;
      content = `Câu ${qIndex}: Vật di chuyển với vận tốc không đổi $v = ${v}$ m/s trong thời gian $t = ${t}$ giây. Quãng đường $s$ là:`;
      options = [`A. ${v*t} m`, `B. ${v+t} m`, `C. ${v/t} m`, `D. ${v} m`];
      correctOption = 0;
      explanation = `s = v * t = ${v} * ${t} = ${v*t} m.`;
    } else if (code === 'chemistry') {
      const m = qIndex * 5;
      content = `Câu ${qIndex}: Cho ${m} gam một chất X. Hòa tan vào nước thu được dung dịch. Khối lượng chất tan là:`;
      options = [`A. ${m} g`, `B. ${m+2} g`, `C. ${m*2} g`, `D. ${m/2} g`];
      correctOption = 0;
      explanation = `Khối lượng chất tan ban đầu = ${m} g.`;
    } else {
      content = `Question ${qIndex}: Choose the correct word: "He is looking forward to _____ his new teacher."`;
      options = [`A. meeting`, `B. meet`, `C. met`, `D. to meet`];
      correctOption = 0;
      explanation = `The phrase "look forward to" is followed by a gerund (V-ing).`;
    }

    list.push({
      subjectId,
      chapterId,
      lessonId,
      content,
      options,
      correctOption,
      explanation,
      difficulty
    });
  }

  return list;
}

if (process.env.NODE_ENV !== 'test') {
  seedDatabase()
    .then(() => {
      console.log('[Seed Finished]');
      process.exit(0);
    })
    .catch((err) => {
      console.error('[Seed Error]:', err);
      process.exit(1);
    });
}
