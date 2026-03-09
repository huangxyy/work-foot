const express = require('express');
const router = express.Router();

module.exports = function(db) {
  // 管理员权限检查中间件
  function requireAdmin(req, res, next) {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ error: '无管理员权限' });
    }
    next();
  }

  router.use(requireAdmin);

  // 获取所有员工列表
  router.get('/employees', (req, res) => {
    const employees = db.prepare(
      'SELECT id, username, name, phone, role, created_at FROM users WHERE role = ? ORDER BY id ASC'
    ).all('employee');
    res.json({ employees });
  });

  // 获取所有打卡记录（支持按日期、员工筛选）
  router.get('/records', (req, res) => {
    const { date, user_id, page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;

    let where = '1=1';
    const params = [];

    if (date) {
      where += ' AND c.date = ?';
      params.push(date);
    }
    if (user_id) {
      where += ' AND c.user_id = ?';
      params.push(Number(user_id));
    }

    const records = db.prepare(`
      SELECT c.*, u.name as user_name, u.username,
        (SELECT COUNT(*) FROM screenshots WHERE checkin_id = c.id) as screenshot_count
      FROM checkins c
      JOIN users u ON c.user_id = u.id
      WHERE ${where}
      ORDER BY c.date DESC, c.checkin_time DESC
      LIMIT ? OFFSET ?
    `).all(...params, Number(limit), Number(offset));

    const countResult = db.prepare(`
      SELECT COUNT(*) as count FROM checkins c WHERE ${where}
    `).get(...params);

    res.json({ records, total: countResult.count, page: Number(page), limit: Number(limit) });
  });

  // 获取某条打卡记录的截图
  router.get('/screenshots/:checkinId', (req, res) => {
    const screenshots = db.prepare(
      'SELECT s.*, u.name as user_name FROM screenshots s JOIN users u ON s.user_id = u.id WHERE s.checkin_id = ? ORDER BY s.upload_time ASC'
    ).all(Number(req.params.checkinId));
    res.json({ screenshots });
  });

  // 获取某日的打卡概览
  router.get('/daily-summary', (req, res) => {
    const { date } = req.query;
    const targetDate = date || new Date().toISOString().split('T')[0];

    const totalEmployees = db.prepare('SELECT COUNT(*) as count FROM users WHERE role = ?').get('employee').count;
    const checkedIn = db.prepare('SELECT COUNT(*) as count FROM checkins WHERE date = ?').get(targetDate).count;

    const details = db.prepare(`
      SELECT u.id, u.name, u.username,
        (SELECT id FROM checkins WHERE user_id = u.id AND date = ?) as checkin_id,
        (SELECT checkin_time FROM checkins WHERE user_id = u.id AND date = ?) as checkin_time,
        (SELECT task_desc FROM checkins WHERE user_id = u.id AND date = ?) as task_desc,
        (SELECT COUNT(*) FROM screenshots s JOIN checkins c ON s.checkin_id = c.id WHERE c.user_id = u.id AND c.date = ?) as screenshot_count
      FROM users u
      WHERE u.role = 'employee'
      ORDER BY u.id ASC
    `).all(targetDate, targetDate, targetDate, targetDate);

    res.json({
      date: targetDate,
      total_employees: totalEmployees,
      checked_in: checkedIn,
      not_checked_in: totalEmployees - checkedIn,
      details
    });
  });

  return router;
};
