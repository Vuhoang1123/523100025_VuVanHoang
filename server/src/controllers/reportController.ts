import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import Report from '../models/Report.js';

export const createReport = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { contentType, targetId, title, reason } = req.body;

    if (!contentType || !title || !reason) {
      return res.status(400).json({ error: 'Vui lòng cung cấp loại nội dung, tiêu đề và lý do báo cáo' });
    }

    const report = await Report.create({
      userId,
      contentType,
      targetId: targetId || null,
      title: title.trim(),
      reason: reason.trim(),
      status: 'pending'
    });

    return res.status(201).json({
      message: 'Cảm ơn bạn đã gửi báo cáo. Giảng viên / Quản trị viên sẽ kiểm tra và phản hồi sớm nhất!',
      report
    });
  } catch (error: any) {
    console.error('Create Report Error:', error);
    return res.status(500).json({ error: 'Lỗi khi gửi báo cáo nội dung' });
  }
};

export const getReports = async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.query;
    const filter: any = {};
    if (status && ['pending', 'resolved', 'dismissed'].includes(status as string)) {
      filter.status = status;
    }

    const reports = await Report.find(filter)
      .populate('userId', 'name email role')
      .populate('resolvedBy', 'name email')
      .sort({ createdAt: -1 });

    return res.json({ reports });
  } catch (error: any) {
    console.error('Get Reports Error:', error);
    return res.status(500).json({ error: 'Lỗi khi tải danh sách báo cáo' });
  }
};

export const updateReportStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'resolved', 'dismissed'].includes(status)) {
      return res.status(400).json({ error: 'Trạng thái không hợp lệ' });
    }

    const report = await Report.findById(id);
    if (!report) {
      return res.status(404).json({ error: 'Không tìm thấy báo cáo' });
    }

    report.status = status;
    report.resolvedAt = new Date();
    report.resolvedBy = req.user?.userId as any;
    await report.save();

    return res.json({ message: 'Đã cập nhật trạng thái xử lý báo cáo', report });
  } catch (error: any) {
    console.error('Update Report Status Error:', error);
    return res.status(500).json({ error: 'Lỗi khi cập nhật trạng thái báo cáo' });
  }
};

