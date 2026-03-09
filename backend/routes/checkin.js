const express = require('express');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

function localDate() {
  return new Date(Date.now() + 8 * 3600000).toISOString().split('T')[0];
}

function localDatetime() {
  return new Date(Date.now() + 8 * 3600000).toISOString().replace('T', ' ').slice(0, 19);
}

// 配置文件上传
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: function(req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, uuidv4() + ext);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: function(req, file, cb) {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('只能上传图片文件'));
    }
  }
});

module.exports = function(db) {
  // 打卡
  router.post('/punch', (req, res) => {
    if (!req.user) return res.status(401).json({ error: '未登录' });

    const today = localDate();
    const now = localDatetime();
    const existing = db.prepare('SELECT id FROM checkins WHERE user_id = ? AND date = ?').get(req.user.id, today);

    if (existing) {
      return res.json({ message: '今日已打卡', checkin_id: existing.id, already: true });
    }

    const taskDesc = req.body.task_desc || '';
    const result = db.prepare('INSERT INTO checkins (user_id, date, checkin_time, task_desc) VALUES (?, ?, ?, ?)').run(req.user.id, today, now, taskDesc);
    res.json({ message: '打卡成功', checkin_id: result.lastInsertRowid, already: false });
  });

  // 更新任务描述
  router.post('/update-task', (req, res) => {
    if (!req.user) return res.status(401).json({ error: '未登录' });
    const today = localDate();
    const { task_desc } = req.body;
    const checkin = db.prepare('SELECT id FROM checkins WHERE user_id = ? AND date = ?').get(req.user.id, today);
    if (!checkin) return res.status(400).json({ error: '请先打卡' });
    db.prepare('UPDATE checkins SET task_desc = ? WHERE id = ?').run(task_desc || '', checkin.id);
    res.json({ message: '任务描述已更新' });
  });

  // 上传截图
  router.post('/upload', upload.array('screenshots', 9), (req, res) => {
    if (!req.user) return res.status(401).json({ error: '未登录' });

    const today = localDate();
    const now = localDatetime();

    // 确保已打卡
    let checkin = db.prepare('SELECT id FROM checkins WHERE user_id = ? AND date = ?').get(req.user.id, today);
    if (!checkin) {
      const result = db.prepare('INSERT INTO checkins (user_id, date, checkin_time) VALUES (?, ?, ?)').run(req.user.id, today, now);
      checkin = { id: result.lastInsertRowid };
    }

    const insertScreenshot = db.prepare(
      'INSERT INTO screenshots (user_id, checkin_id, filename, original_name, date) VALUES (?, ?, ?, ?, ?)'
    );

    const files = [];
    for (const file of req.files) {
      insertScreenshot.run(req.user.id, checkin.id, file.filename, file.originalname, today);
      files.push({ filename: file.filename, original_name: file.originalname });
    }

    res.json({ message: '上传成功', files });
  });

  // 获取今日打卡状态
  router.get('/today', (req, res) => {
    if (!req.user) return res.status(401).json({ error: '未登录' });

    const today = localDate();
    const checkin = db.prepare('SELECT * FROM checkins WHERE user_id = ? AND date = ?').get(req.user.id, today);

    let screenshots = [];
    if (checkin) {
      screenshots = db.prepare('SELECT * FROM screenshots WHERE checkin_id = ?').all(checkin.id);
    }

    res.json({ checkin: checkin || null, screenshots });
  });

  // 获取个人打卡历史
  router.get('/history', (req, res) => {
    if (!req.user) return res.status(401).json({ error: '未登录' });

    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const checkins = db.prepare(`
      SELECT c.*, 
        (SELECT COUNT(*) FROM screenshots WHERE checkin_id = c.id) as screenshot_count
      FROM checkins c 
      WHERE c.user_id = ? 
      ORDER BY c.date DESC 
      LIMIT ? OFFSET ?
    `).all(req.user.id, Number(limit), Number(offset));

    const total = db.prepare('SELECT COUNT(*) as count FROM checkins WHERE user_id = ?').get(req.user.id).count;

    res.json({ checkins, total, page: Number(page), limit: Number(limit) });
  });

  // 获取某天的截图
  router.get('/screenshots/:date', (req, res) => {
    if (!req.user) return res.status(401).json({ error: '未登录' });

    const screenshots = db.prepare(
      'SELECT * FROM screenshots WHERE user_id = ? AND date = ? ORDER BY upload_time ASC'
    ).all(req.user.id, req.params.date);

    res.json({ screenshots });
  });

  return router;
};
