# 每日打卡截图收集系统

员工每日打卡 + 任务描述（灵活填写） + 任务截图上传，管理员查看记录。提供 H5 Web App 和微信小程序两个版本。

## 项目结构

```
├── backend/        # 后端 API（Express + SQLite），H5 和小程序共用
├── frontend/       # H5 Web App（React + Vite + TailwindCSS）
└── miniprogram/    # 微信小程序（原生开发）
```

## 快速启动

### 1. 后端
```bash
cd backend
npm install
npm run dev
```
后端运行在 http://localhost:3001

### 2. H5 前端
```bash
cd frontend
npm install
npm run dev
```
前端运行在 http://localhost:5173

### 3. 微信小程序
1. 打开 **微信开发者工具**
2. 导入项目，选择 `miniprogram/` 目录
3. 在 `project.config.json` 中填入你的 AppID
4. 确保后端已启动（小程序通过 `app.js` 中的 `baseUrl` 访问后端）

> 开发阶段需在微信开发者工具中关闭"不校验合法域名"

## 测试账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 管理员 | admin | admin123 |
| 员工 | zhangsan | 123456 |
| 员工 | lisi | 123456 |
| 员工 | wangwu | 123456 |

## 功能

- **员工端**：打卡、填写任务描述（灵活填写）、上传任务截图、查看历史记录
- **管理员端**：按日期查看打卡概览、查看员工截图和任务描述

## 技术栈

- **H5 前端**：React + Vite + TailwindCSS + Lucide Icons
- **小程序**：微信小程序原生开发（WXML + WXSS + JS）
- **后端**：Express + SQLite + JWT
- **图片存储**：本地文件系统（生产环境可切换 OSS）
