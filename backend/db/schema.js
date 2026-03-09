const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(__dirname, 'checkin.db');

function initDB() {
  const db = new Database(DB_PATH);

  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'employee',
      phone TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS checkins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      checkin_time DATETIME DEFAULT CURRENT_TIMESTAMP,
      date TEXT NOT NULL,
      task_desc TEXT DEFAULT '',
      FOREIGN KEY (user_id) REFERENCES users(id),
      UNIQUE(user_id, date)
    );

    CREATE TABLE IF NOT EXISTS screenshots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      checkin_id INTEGER,
      filename TEXT NOT NULL,
      original_name TEXT NOT NULL,
      upload_time DATETIME DEFAULT CURRENT_TIMESTAMP,
      date TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (checkin_id) REFERENCES checkins(id)
    );
  `);

  // 创建默认管理员账号
  const adminExists = db.prepare('SELECT id FROM users WHERE username = ?').get('admin');
  if (!adminExists) {
    const hash = bcrypt.hashSync('admin123', 10);
    db.prepare('INSERT INTO users (username, password, name, role) VALUES (?, ?, ?, ?)').run('admin', hash, '管理员', 'admin');
  }

  // 创建几个测试员工账号
  const testUsers = [
    { username: 'zhangsan', name: '张三', phone: '13800001111' },
    { username: 'lisi', name: '李四', phone: '13800002222' },
    { username: 'wangwu', name: '王五', phone: '13800003333' },
  ];
  const insertUser = db.prepare('INSERT OR IGNORE INTO users (username, password, name, role, phone) VALUES (?, ?, ?, ?, ?)');
  for (const u of testUsers) {
    const hash = bcrypt.hashSync('123456', 10);
    insertUser.run(u.username, hash, u.name, 'employee', u.phone);
  }

  return db;
}

module.exports = { initDB };
