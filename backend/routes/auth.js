const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const router = express.Router();

const JWT_SECRET = 'checkin-app-secret-key-2024';

module.exports = function(db) {
  // 登录
  router.post('/login', (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: '请输入用户名和密码' });
    }

    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
    if (!user) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    if (!bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, name: user.name, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: { id: user.id, username: user.username, name: user.name, role: user.role }
    });
  });

  // 获取当前用户信息
  router.get('/me', (req, res) => {
    if (!req.user) return res.status(401).json({ error: '未登录' });
    res.json({ user: req.user });
  });

  // 修改密码
  router.post('/change-password', (req, res) => {
    if (!req.user) return res.status(401).json({ error: '未登录' });
    const { old_password, new_password } = req.body;
    if (!old_password || !new_password) return res.status(400).json({ error: '请输入旧密码和新密码' });
    if (new_password.length < 6) return res.status(400).json({ error: '新密码至少6位' });

    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    if (!bcrypt.compareSync(old_password, user.password)) {
      return res.status(400).json({ error: '旧密码错误' });
    }

    const hash = bcrypt.hashSync(new_password, 10);
    db.prepare('UPDATE users SET password = ? WHERE id = ?').run(hash, req.user.id);
    res.json({ message: '密码修改成功' });
  });

  return router;
};

module.exports.JWT_SECRET = JWT_SECRET;
