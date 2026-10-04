import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

def set_cell_background(cell, fill_color):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_color}"/>')
    tcPr.append(shd)

def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = parse_xml(f'<w:tcMar {nsdecls("w")}><w:top w:w="{top}" w:type="dxa"/><w:bottom w:w="{bottom}" w:type="dxa"/><w:left w:w="{left}" w:type="dxa"/><w:right w:w="{right}" w:type="dxa"/></w:tcMar>')
    tcPr.append(tcMar)

def create_report():
    doc = docx.Document()
    
    # Page Setup - Margins 1 inch
    for section in doc.sections:
        section.top_margin = Inches(1)
        section.bottom_margin = Inches(1)
        section.left_margin = Inches(1)
        section.right_margin = Inches(1)

    # Styles Setup
    normal_style = doc.styles['Normal']
    normal_style.font.name = 'Times New Roman'
    normal_style.font.size = Pt(13)
    normal_style.font.color.rgb = RGBColor(0x2D, 0x37, 0x48)

    # Title
    p_title = doc.add_paragraph()
    p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run_title = p_title.add_run('BÁO CÁO PHÂN TÍCH VÀ THIẾT KẾ GIẢI PHÁP\nHỆ THỐNG QUẢN LÝ HỌC TẬP THPT TÍCH HỢP AI TUTOR (CONTROLLED RAG)')
    run_title.font.name = 'Times New Roman'
    run_title.font.size = Pt(18)
    run_title.font.bold = True
    run_title.font.color.rgb = RGBColor(0x1A, 0x36, 0x5D)

    p_sub = doc.add_paragraph()
    p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run_sub = p_sub.add_run('Các môn Toán - Vật Lý - Hóa Học - Tiếng Anh (Lớp 10, 11, 12)\nNguồn học liệu chuẩn hóa: giaokhoaonline.com')
    run_sub.font.size = Pt(13)
    run_sub.font.italic = True
    run_sub.font.color.rgb = RGBColor(0x4A, 0x55, 0x68)

    doc.add_paragraph().paragraph_format.space_after = Pt(12)

    def add_heading_1(text):
        h = doc.add_paragraph()
        h.paragraph_format.space_before = Pt(18)
        h.paragraph_format.space_after = Pt(8)
        h.paragraph_format.keep_with_next = True
        run = h.add_run(text)
        run.font.name = 'Times New Roman'
        run.font.size = Pt(15)
        run.font.bold = True
        run.font.color.rgb = RGBColor(0x1A, 0x36, 0x5D)
        return h

    def add_heading_2(text):
        h = doc.add_paragraph()
        h.paragraph_format.space_before = Pt(14)
        h.paragraph_format.space_after = Pt(6)
        h.paragraph_format.keep_with_next = True
        run = h.add_run(text)
        run.font.name = 'Times New Roman'
        run.font.size = Pt(13.5)
        run.font.bold = True
        run.font.color.rgb = RGBColor(0x2B, 0x6C, 0xB0)
        return h

    def add_heading_3(text):
        h = doc.add_paragraph()
        h.paragraph_format.space_before = Pt(10)
        h.paragraph_format.space_after = Pt(4)
        h.paragraph_format.keep_with_next = True
        run = h.add_run(text)
        run.font.name = 'Times New Roman'
        run.font.size = Pt(13)
        run.font.bold = True
        run.font.color.rgb = RGBColor(0x2D, 0x37, 0x48)
        return h

    def add_body(text, bold_prefix=""):
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(6)
        p.paragraph_format.line_spacing = 1.25
        if bold_prefix:
            r_b = p.add_run(bold_prefix)
            r_b.font.bold = True
            r_b.font.color.rgb = RGBColor(0x1A, 0x36, 0x5D)
        p.add_run(text)
        return p

    def add_bullet(text, bold_prefix=""):
        p = doc.add_paragraph(style='List Bullet')
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.line_spacing = 1.2
        if bold_prefix:
            r_b = p.add_run(bold_prefix)
            r_b.font.bold = True
        p.add_run(text)
        return p

    def add_box(title, content):
        tbl = doc.add_table(rows=1, cols=1)
        tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
        cell = tbl.cell(0, 0)
        set_cell_background(cell, "F7FAFC")
        set_cell_margins(cell, top=140, bottom=140, left=200, right=200)
        p = cell.paragraphs[0]
        p.paragraph_format.space_after = Pt(4)
        r_t = p.add_run(f"📌 {title}\n")
        r_t.font.bold = True
        r_t.font.color.rgb = RGBColor(0x2B, 0x6C, 0xB0)
        r_c = p.add_run(content)
        r_c.font.size = Pt(11.5)
        doc.add_paragraph().paragraph_format.space_after = Pt(6)

    # -------------------------------------------------------------
    # MỞ ĐẦU
    # -------------------------------------------------------------
    add_heading_1("MỞ ĐẦU")
    
    add_heading_2("1. Bối cảnh thực tế")
    add_body(" Trong kỷ nguyên chuyển đổi số giáo dục theo Chương trình Giáo dục phổ thông (GDPT) mới năm 2018 của Bộ Giáo dục & Đào tạo, việc ứng dụng Công nghệ Thông tin và Trí tuệ Nhân tạo (AI) trong tự học đã trở thành nhu cầu cấp thiết của học sinh Trung học Phổ thông (THPT). Học sinh cần một nền tảng học tập trực tuyến 24/7 cho 4 môn học cốt lõi: Toán Học, Vật Lý, Hóa Học và Tiếng Anh (Lớp 10, 11, 12).")

    add_heading_2("2. Vấn đề cần giải quyết")
    add_bullet("Học sinh phân tán thời gian và khó khăn khi tìm kiếm học liệu chuẩn hóa, cô đọng giữa vô vàn nguồn thông tin không chính thống trên mạng.", "Học liệu phân tán: ")
    add_bullet("Các mô hình AI phổ thông (như ChatGPT bản công cộng) dễ phát sinh 'ảo giác' (hallucination), trả lời sai công thức Toán/Lý/Hóa hoặc đưa ra kiến thức không nằm trong khung chương trình SGK Việt Nam.", "Rủi ro AI ảo giác: ")
    add_bullet("Giáo viên tốn nhiều thời gian trong khâu ra đề thi 30 câu ngẫu nhiên, chấm bài thủ công và theo dõi tiến độ chi tiết của từng học sinh.", "Tải công việc giáo viên: ")

    add_heading_2("3. Nhóm người dùng mục tiêu")
    add_bullet("Học sinh THPT (Lớp 10, 11, 12) có nhu cầu tự học, ôn thi và luyện trắc nghiệm Quizziz.", "Học sinh (Student): ")
    add_bullet("Giáo viên / Biên soạn nội dung muốn tạo bài giảng, ngân hàng câu hỏi và duyệt đề thi.", "Giảng viên (Teacher): ")
    add_bullet("Quản trị viên quản lý người dùng, duyệt phản hồi vi phạm và bảo trì hệ thống.", "Quản trị viên (Admin): ")

    add_heading_2("4. Giá trị sử dụng của sản phẩm")
    add_body(" Xây dựng một Hệ thống Quản lý Học tập (LMS) tích hợp Trợ lý Trí tuệ Nhân tạo AI Tutor hoạt động theo cơ chế RAG Kiểm Soát (Controlled Retrieval-Augmented Generation). AI chỉ truy xuất và giải đáp dựa trên nguồn học liệu đã được Giáo viên/Bộ GD&ĐT duyệt trước (trích dẫn từ giaokhoaonline.com), giúp 100% câu trả lời có trích dẫn nguồn minh bạch, chính xác tuyệt đối về công thức Toán/Lý/Hóa (LaTeX/KaTeX) và tự động hóa quy trình quản lý học tập.")

    add_heading_2("5. Tóm tắt Mục tiêu, Phạm vi, Dữ liệu & Cấu trúc Báo cáo")
    add_bullet("Xây dựng thành công Website học tập đáp ứng 8 tiêu chuẩn chức năng cốt lõi, thời gian phản hồi API < 500ms, độ chính xác RAG > 95%.", "Mục tiêu: ")
    add_bullet("Thí điểm 4 môn Toán, Lý, Hóa, Tiếng Anh cho Lớp 10, 11, 12 với 60 Chương, 60 Bài học, 360 Câu hỏi.", "Phạm vi: ")
    add_bullet("Bàn giao mã nguồn đĩa (React/Next.js Client, Express API, MongoDB CSDL) và tài liệu phân tích thiết kế.", "Sản phẩm bàn giao: ")

    # -------------------------------------------------------------
    # CHƯƠNG 1
    # -------------------------------------------------------------
    add_heading_1("CHƯƠNG 1. TỔNG QUAN ĐỀ TÀI VÀ CƠ SỞ THỰC HIỆN")

    add_heading_2("1.1. Bài toán và lý do lựa chọn")
    add_body("Nhu cầu tự học linh hoạt của học sinh THPT hiện nay đòi hỏi sự kết hợp giữa hệ thống quản lý học tập chuẩn hóa (LMS) và công cụ tương tác thông minh (AI Tutor). Việc lựa chọn đề tài xuất phát từ 3 lý do cốt lõi:\n1) Nhu cầu học cá nhân hóa mọi lúc mọi nơi.\n2) Sự thiếu hụt công cụ cô đọng kiến thức và công thức chuẩn SGK.\n3) Rủi ro lớn từ các công cụ AI tự do đưa ra đáp án sai lệch nếu không được kiểm soát nguồn trích dẫn (Controlled RAG).")

    add_heading_2("1.2. Mục tiêu đề tài")
    add_bullet("Thí điểm 4 môn học: Toán Học, Vật Lý, Hóa Học, Tiếng Anh cho khối Lớp 10, 11, 12.", "Phạm vi môn học: ")
    add_bullet("Học sinh, Giáo viên / Biên soạn nội dung, Quản trị viên.", "Nhóm người dùng: ")
    add_bullet("Quản lý học liệu, Đọc bài giảng Markdown/LaTeX, Xem video YouTube nhúng, Làm trắc nghiệm Quizziz, Thi thử 30 câu 45 phút, Trò chuyện AI Tutor có trích dẫn nguồn, Báo cáo tiến độ.", "Chức năng cốt lõi: ")
    add_bullet("60 Chương học, 60 Bài giảng chi tiết, 360 Câu hỏi trắc nghiệm độc lập.", "Quy mô dữ liệu: ")
    add_bullet("Thời gian nạp trang < 1.5s, thời gian phản hồi AI < 3s, độ chính xác hiển thị công thức LaTeX 100%, 0 lỗi build.", "Kết quả đo được: ")

    add_heading_2("1.3. Đối tượng sử dụng, phạm vi và giới hạn")
    add_body("Hệ thống phân định rõ ràng ranh giới và quyền hạn giữa các vai trò:")
    
    # Table of Roles & Security Boundaries
    t_role = doc.add_table(rows=4, cols=3)
    t_role.alignment = WD_TABLE_ALIGNMENT.CENTER
    headers = ["Vai Trò", "Quyền Hạn Được Phép", "Giới Hạn & Ràng Buộc AI"]
    for i, h in enumerate(headers):
        cell = t_role.cell(0, i)
        set_cell_background(cell, "1A365D")
        p = cell.paragraphs[0]
        r = p.add_run(h)
        r.font.bold = True
        r.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)

    data_role = [
        ("Học Sinh (Student)", "Xem bài học, làm Quizziz, thi 30 câu, xem tiến độ, lưu bookmark, hỏi AI Tutor.", "Không có quyền sửa/xóa bài giảng hoặc can thiệp hàng chờ duyệt AI."),
        ("Giáo Viên (Teacher)", "Thêm/Xóa bài giảng, Thêm/Xóa chương, tạo câu hỏi, duyệt hàng chờ AI (Audit Queue), sinh đề thi tự động.", "AI KHÔNG ĐƯỢC tự động nạp câu hỏi mới vào CSDL chính thức mà bắt buộc Giáo viên phải bấm 'Duyệt'."),
        ("Quản Trị Viên (Admin)", "Quản lý toàn bộ người dùng, duyệt báo cáo vi phạm, khóa tài khoản, giám sát thống kê.", "AI không có quyền tự thay đổi phân quyền người dùng hoặc xóa CSDL.")
    ]
    for row_idx, data in enumerate(data_role, start=1):
        bg = "F7FAFC" if row_idx % 2 == 1 else "FFFFFF"
        for col_idx, text in enumerate(data):
            cell = t_role.cell(row_idx, col_idx)
            set_cell_background(cell, bg)
            set_cell_margins(cell, top=80, bottom=80, left=100, right=100)
            cell.paragraphs[0].add_run(text).font.size = Pt(11)

    doc.add_paragraph().paragraph_format.space_after = Pt(6)

    add_heading_2("1.4. Dữ liệu đầu vào, đầu ra và ràng buộc")
    add_bullet("Nội dung bài học chuẩn định dạng Markdown, công thức Toán/Lý/Hóa chuẩn LaTeX ($...$), link video YouTube Embed.", "Dữ liệu đầu vào: ")
    add_bullet("Kết quả chấm điểm tự động, đáp án chi tiết kèm lời giải, thống kê XP/Streak, câu trả lời AI kèm thẻ trích dẫn [SGK...].", "Dữ liệu đầu ra: ")
    add_bullet("Trích dẫn nguồn học liệu công khai giaokhoaonline.com theo chuẩn GDPT 2018; Bảo mật thông tin tài khoản qua mã hóa bcrypt và JWT Token.", "Ràng buộc bản quyền & bảo mật: ")

    add_heading_2("1.5. Cơ sở lý thuyết, công nghệ và công cụ")
    add_bullet("Kiến trúc LMS quản lý tiến trình học tập, theo dõi bài học đã hoàn thành và đánh giá năng lực.", "Hệ thống LMS: ")
    add_bullet("Kỹ thuật kết hợp Truy xuất Tri thức (Retrieval) và Sinh câu trả lời (Generation). Dữ liệu SGK được chia nhỏ (Chunking), tạo Vector Embedding và truy xuất bằng Cosine Similarity.", "Mô hình RAG (Retrieval-Augmented Generation): ")
    add_bullet("Thiết kế System Prompt đóng vai 'Trợ lý Giáo viên THPT', bắt buộc kèm trích dẫn nguồn và từ chối câu hỏi ngoài phạm vi.", "Kỹ thuật Prompt Engineering: ")
    add_bullet("Groundedness (Tính căn cứ nguồn), Relevance (Độ liên quan), Citation Precision (Độ chính xác trích dẫn).", "Tiêu chí đánh giá AI: ")

    # -------------------------------------------------------------
    # CHƯƠNG 2
    # -------------------------------------------------------------
    add_heading_1("CHƯƠNG 2. PHÂN TÍCH VÀ THIẾT KẾ GIẢI PHÁP")

    add_heading_2("2.1. Phân tích yêu cầu")
    add_heading_3("2.1.1. Yêu cầu chức năng (Functional Requirements)")
    add_bullet("Đăng ký, Đăng nhập (JWT), Khôi phục phiên làm việc (Session Restoration), Phân quyền 3 vai trò.", "RF-01: Quản lý Tài khoản & Phân quyền: ")
    add_bullet("Xem cây thư mục Môn -> Chương -> Bài học; Đọc nội dung Markdown/LaTeX; Xem video nhúng bảo mật youtube-nocookie.com.", "RF-02: Quản lý Học liệu & Bài giảng: ")
    add_bullet("Luyện tập Quizziz theo bài học; Thi thử 30 câu 45 phút có đếm ngược thời gian và bảng quản lý câu hỏi.", "RF-03: Kiểm tra & Chấm điểm: ")
    add_bullet("Hỏi đáp RAG kiểm soát nguồn; Trích dẫn đúng bài học SGK; Từ chối câu hỏi ngoài phạm vi; Hỏi lại khi đề mơ hồ.", "RF-04: Trợ lý AI Tutor: ")
    add_bullet("Giao diện Giáo viên tạo bài học, xóa bài học/chương; Hàng chờ duyệt câu hỏi AI (Audit Queue); Tạo đề 30 câu tự động bằng Gemini.", "RF-05: Quản trị & Kiểm duyệt: ")

    add_heading_3("2.1.2. Yêu cầu phi chức năng (Non-Functional Requirements)")
    add_bullet("Thời gian phản hồi API < 500ms; Thời gian phản hồi RAG AI < 3s; Render công thức KaTeX < 100ms.", "RNF-01: Hiệu năng (Performance): ")
    add_bullet("Mã hóa mật khẩu bcrypt; Xác thực Token JWT; Chống xss/CSRF; Phân quyền route riêng biệt.", "RNF-02: Bảo mật (Security): ")
    add_bullet("Giao diện Gamified bắt mắt, hỗ trợ Responsive trên Mobile/Tablet/Desktop; 100% không lỗi vỡ khung.", "RNF-03: Khả dụng (Usability): ")
    add_bullet("100% câu trả lời RAG phải có nhãn trích dẫn nguồn bài học cụ thể để phục vụ kiểm tra truy vết.", "RNF-04: Khả năng truy vết (Traceability): ")

    add_heading_2("2.2. Use case và luồng AI")
    add_heading_3("2.2.1. Sơ đồ Use Case tổng thể")
    
    add_box("SƠ ĐỒ USE CASE HỆ THỐNG (SYSTEM USE CASE DIAGRAM)",
            "[HỌC SINH] ---> (Đăng ký / Đăng nhập)\n"
            "          ---> (Xem bài giảng Markdown & Video YouTube)\n"
            "          ---> (Luyện tập Quizziz & Thi thử 30 câu)\n"
            "          ---> (Hỏi đáp AI Tutor - Controlled RAG)\n"
            "          ---> (Theo dõi Tiến độ & Lưu Bài học)\n\n"
            "[GIÁO VIÊN] ---> (Tạo / Xóa Bài học & Chương học)\n"
            "           ---> (Duyệt Hàng chờ Câu hỏi AI - Audit Queue)\n"
            "           ---> (Tự động Sinh Đề thi 30 câu bằng Gemini AI)\n\n"
            "[ADMIN]    ---> (Quản lý Người dùng & Phân quyền)\n"
            "           ---> (Duyệt Báo cáo Vi phạm Content Moderation)")

    add_heading_3("2.2.2. Pipeline xử lý RAG & Luồng dữ liệu AI")
    
    add_box("LUỒNG PIPELINE RAG KIỂM SOÁT (CONTROLLED RAG DATA PIPELINE)",
            "1. Nạp học liệu (Data Ingestion): Thu thập nội dung SGK từ giaokhoaonline.com -> Lưu MongoDB.\n"
            "2. Phân đoạn (Chunking): Chia bài học thành từng đoạn tri thức nhỏ (200-500 từ) kèm Metadata (Môn, Lớp, Chương).\n"
            "3. Vector Search / Matching: Khi Học sinh hỏi -> Hệ thống trích xuất từ khóa/ngữ nghĩa -> Tìm kiếm đoạn tri thức liên quan nhất trong CSDL.\n"
            "4. Context Prompting: Ghép đoạn tri thức khớp vào System Prompt ràng buộc nghiêm ngặt.\n"
            "5. Gemini Model Execution: Gọi Gemini API sinh câu trả lời kèm thẻ [Nguồn: SGK Môn...].\n"
            "6. Render Response: Trả về Client render công thức toán LaTeX & Nguồn trích dẫn minh bạch.")

    add_heading_2("2.3. Kiến trúc hệ thống")
    add_body("Hệ thống được thiết kế theo kiến trúc 4 tầng chuẩn công nghiệp (4-Tier Modular Architecture):")

    add_box("SƠ ĐỒ KIẾN TRÚC HỆ THỐNG 4 TẦNG (SYSTEM ARCHITECTURE DIAGRAM)",
            "+-----------------------------------------------------------------------+\n"
            "| 1. CLIENT LAYER (Next.js 14, React 18, Tailwind CSS, KaTeX Render)     |\n"
            "+-----------------------------------------------------------------------+\n"
            "                                   | (HTTP REST API / JSON)\n"
            "                                   v\n"
            "+-----------------------------------------------------------------------+\n"
            "| 2. API GATEWAY & SECURITY LAYER (Node.js/Express, JWT Middleware)     |\n"
            "+-----------------------------------------------------------------------+\n"
            "                                   |\n"
            "                 +-----------------+-----------------+\n"
            "                 |                                   |\n"
            "                 v                                   v\n"
            "+-----------------------------------+   +-------------------------------+ \n"
            "| 3. SERVICE & RAG AI LAYER         |   | 4. DATA LAYER                 | \n"
            "| - Controlled RAG Engine           |   | - MongoDB Local (studyai DB)  | \n"
            "| - Google Gemini API Integration   |   | - Collections: User, Subject, | \n"
            "| - Youtube Embed Parser            |   |   Lesson, Question, Test...   | \n"
            "+-----------------------------------+   +-------------------------------+ ")

    add_heading_3("2.3.1. Cơ chế xử lý lỗi và ngoại lệ (Error Handling & Fallbacks)")
    add_bullet("Chuyển sang chế độ nhúng tự động 'youtube-nocookie.com' và cung cấp nút dự phòng 'Xem trực tiếp trên YouTube ↗'.", "Khi Video YouTube bị chặn/lỗi: ")
    add_bullet("Tự động chuyển về câu trả lời mặc định từ CSDL bài học và thông báo lỗi tới người dùng mà không làm sập ứng dụng.", "Khi Gemini API quá tải hoặc mất mạng: ")
    add_bullet("AI nhận diện thiếu dữ kiện và chủ động hỏi lại học sinh để làm rõ đề bài thay vì đoán mò.", "Khi không tìm thấy nguồn bài học phù hợp: ")

    add_heading_2("2.4. Thiết kế dữ liệu (ERD)")
    add_body("Mô hình Dữ liệu Quan hệ (ERD - Entity Relationship Diagram) thiết kế trên MongoDB bao gồm 10 Tập thực thể chính:")

    # ERD Table
    t_erd = doc.add_table(rows=11, cols=3)
    t_erd.alignment = WD_TABLE_ALIGNMENT.CENTER
    headers_erd = ["Tên Collection", "Các Trường Chính (Fields)", "Mối Quan Hệ (Relationships)"]
    for i, h in enumerate(headers_erd):
        cell = t_erd.cell(0, i)
        set_cell_background(cell, "1A365D")
        p = cell.paragraphs[0]
        r = p.add_run(h)
        r.font.bold = True
        r.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)

    data_erd = [
        ("User", "_id, name, email, password, role, grade, streakDays", "1 - N với LessonProgress, TestAttempt"),
        ("Subject", "_id, name, code, description, icon, grade", "1 - N với Chapter, Question, Test"),
        ("Chapter", "_id, subjectId, title, order, description", "N - 1 với Subject, 1 - N với Lesson"),
        ("Lesson", "_id, chapterId, subjectId, title, summary, contentMarkdown, videoUrl", "N - 1 với Chapter, 1 - N với Question"),
        ("Question", "_id, subjectId, chapterId, lessonId, content, options, correctOption, explanation, difficulty", "N - 1 với Subject/Lesson, N - N trong Test"),
        ("Test", "_id, title, subjectId, grade, durationMinutes, questions", "1 - N với TestAttempt, chứa mảng Question IDs"),
        ("TestAttempt", "_id, userId, testId, score, userAnswers, durationSeconds, completedAt", "N - 1 với User và Test"),
        ("LessonProgress", "_id, userId, subjectId, completedLessonIds, lastAccessedAt", "N - 1 với User và Subject"),
        ("AIConversation", "_id, userId, messages[{sender, text, citations}], createdAt", "N - 1 với User"),
        ("Report", "_id, userId, targetType, targetId, reason, status", "N - 1 với User")
    ]
    for row_idx, data in enumerate(data_erd, start=1):
        bg = "F7FAFC" if row_idx % 2 == 1 else "FFFFFF"
        for col_idx, text in enumerate(data):
            cell = t_erd.cell(row_idx, col_idx)
            set_cell_background(cell, bg)
            set_cell_margins(cell, top=60, bottom=60, left=80, right=80)
            cell.paragraphs[0].add_run(text).font.size = Pt(10.5)

    doc.add_paragraph().paragraph_format.space_after = Pt(6)

    add_heading_2("2.5. Thiết kế giao diện, API và Prompt")
    add_heading_3("2.5.1. Danh sách RESTful API Endpoints")

    # API Table
    t_api = doc.add_table(rows=9, cols=3)
    t_api.alignment = WD_TABLE_ALIGNMENT.CENTER
    headers_api = ["Phương Thức & Endpoint", "Mô Tả Chức Năng", "Quyền Hạn (Auth)"]
    for i, h in enumerate(headers_api):
        cell = t_api.cell(0, i)
        set_cell_background(cell, "1A365D")
        p = cell.paragraphs[0]
        r = p.add_run(h)
        r.font.bold = True
        r.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)

    data_api = [
        ("POST /api/auth/register", "Đăng ký tài khoản học sinh/giáo viên mới", "Public"),
        ("POST /api/auth/login", "Đăng nhập và lấy JWT Token", "Public"),
        ("GET /api/subjects", "Lấy danh sách môn học theo khối lớp", "Public / User"),
        ("GET /api/subjects/lessons/:id", "Lấy nội dung chi tiết bài học (Markdown & Video)", "User Authenticated"),
        ("POST /api/tests/:id/submit", "Nộp bài thi trắc nghiệm và chấm điểm tự động", "User Authenticated"),
        ("POST /api/ai/chat", "Hỏi đáp AI Tutor theo cơ chế Controlled RAG", "User Authenticated"),
        ("POST /api/admin/lessons", "Tạo bài học mới vào CSDL", "Teacher / Admin"),
        ("DELETE /api/admin/lessons/:id", "Xóa bài học khỏi CSDL", "Teacher / Admin")
    ]
    for row_idx, data in enumerate(data_api, start=1):
        bg = "F7FAFC" if row_idx % 2 == 1 else "FFFFFF"
        for col_idx, text in enumerate(data):
            cell = t_api.cell(row_idx, col_idx)
            set_cell_background(cell, bg)
            set_cell_margins(cell, top=60, bottom=60, left=80, right=80)
            cell.paragraphs[0].add_run(text).font.size = Pt(10.5)

    doc.add_paragraph().paragraph_format.space_after = Pt(6)

    add_heading_3("2.5.2. Mẫu System Prompt chuẩn hóa cho RAG AI Tutor")
    add_box("SYSTEM PROMPT MẪU CHO TRỢ LÝ AI TUTOR (CONTROLLED RAG)",
            "Bạn là Trợ lý AI Tutor chuyên biệt cho học sinh THPT các môn Toán, Lý, Hóa, Tiếng Anh Lớp 10-12.\n"
            "QUY TẮC BẮT BUỘC:\n"
            "1. Chỉ sử dụng thông tin trong Nguồn Học Liệu SGK được cung cấp bên dưới để trả lời.\n"
            "2. Trình bày công thức Toán/Lý/Hóa bằng định dạng LaTeX (ví dụ: $a^2 + b^2 = c^2$, $\\int f(x)dx$).\n"
            "3. Cuối câu trả lời BẮT BUỘC kèm thẻ trích dẫn nguồn dạng: [Nguồn: SGK Môn... - giaokhoaonline.com].\n"
            "4. Nếu câu hỏi nằm NGOÀI PHẠM VI SGK THPT, hãy từ chối lịch sự và gợi ý quay lại kiến thức THPT.\n"
            "5. Nếu câu hỏi MƠ HỒ/THIẾU THÔNG SỐ, hãy hỏi lại học sinh để bổ sung dữ kiện trước khi giải.")

    # Save docx
    file_path = "e:\\website học tập\\Bao_Cao_Phan_Tich_Thiet_Ke_He_Thong_Hoc_Tap_AI.docx"
    doc.save(file_path)
    print(f"Word document saved successfully to: {file_path}")

if __name__ == "__main__":
    import sys
    sys.stdout.reconfigure(encoding='utf-8')
    create_report()
