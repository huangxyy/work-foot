const api = require('../../utils/api');
const app = getApp();

Page({
  data: {
    dateStr: '',
    timeStr: '',
    isCheckedIn: false,
    checkinTime: '',
    taskDesc: '',
    tempFiles: [],
    screenshots: [],
    message: '',
    isAdmin: false,
    baseUrl: ''
  },

  onLoad() {
    this.setData({ baseUrl: app.globalData.baseUrl });
  },

  onShow() {
    if (!app.checkLogin()) return;
    const userInfo = app.globalData.userInfo;
    this.setData({ isAdmin: userInfo && userInfo.role === 'admin' });
    this.updateTime();
    this.loadToday();
    // 每秒更新时间
    this._timer = setInterval(() => this.updateTime(), 1000);
  },

  onHide() {
    if (this._timer) clearInterval(this._timer);
  },

  onUnload() {
    if (this._timer) clearInterval(this._timer);
  },

  updateTime() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const day = now.getDate();
    const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
    const weekday = weekdays[now.getDay()];
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');

    this.setData({
      dateStr: `${year}年${month}月${day}日 星期${weekday}`,
      timeStr: `${hours}:${minutes}`
    });
  },

  async loadToday() {
    try {
      const data = await api.getToday();
      this.setData({
        isCheckedIn: !!data.checkin,
        checkinTime: data.checkin ? (data.checkin.checkin_time || '').split(' ')[1]?.slice(0, 5) : '',
        taskDesc: data.checkin ? (data.checkin.task_desc || '') : '',
        screenshots: data.screenshots || []
      });
    } catch (err) {
      console.error('获取今日状态失败', err);
    }
  },

  async handlePunch() {
    if (this.data.isCheckedIn) return;

    try {
      await api.punch(this.data.taskDesc);
      this.setData({ message: '打卡成功！' });
      this.loadToday();
      setTimeout(() => this.setData({ message: '' }), 3000);
    } catch (err) {
      wx.showToast({ title: err.message || '打卡失败', icon: 'none' });
    }
  },

  onTaskInput(e) {
    this.setData({ taskDesc: e.detail.value });
  },

  async saveTaskDesc() {
    if (!this.data.isCheckedIn) return;
    try {
      await api.updateTask(this.data.taskDesc);
    } catch (err) {
      console.error('保存任务描述失败', err);
    }
  },

  chooseImage() {
    wx.chooseMedia({
      count: 9 - this.data.tempFiles.length,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const newFiles = res.tempFiles.map(f => f.tempFilePath);
        this.setData({
          tempFiles: [...this.data.tempFiles, ...newFiles]
        });
      }
    });
  },

  removeTemp(e) {
    const index = e.currentTarget.dataset.index;
    const tempFiles = this.data.tempFiles.filter((_, i) => i !== index);
    this.setData({ tempFiles });
  },

  async handleUpload() {
    if (this.data.tempFiles.length === 0) return;

    wx.showLoading({ title: '上传中...' });
    try {
      for (const filePath of this.data.tempFiles) {
        await api.uploadFile(filePath);
      }
      wx.hideLoading();
      this.setData({ tempFiles: [], message: '截图上传成功！' });
      this.loadToday();
      setTimeout(() => this.setData({ message: '' }), 3000);
    } catch (err) {
      wx.hideLoading();
      wx.showToast({ title: err.message || '上传失败', icon: 'none' });
    }
  },

  previewImage(e) {
    const url = e.currentTarget.dataset.url;
    const urls = this.data.screenshots.map(s => this.data.baseUrl + '/uploads/' + s.filename);
    wx.previewImage({ current: url, urls });
  },

  goAdmin() {
    wx.navigateTo({ url: '/pages/admin/admin' });
  },

  handleLogout() {
    wx.showModal({
      title: '提示',
      content: '确定退出登录？',
      success(res) {
        if (res.confirm) {
          app.logout();
        }
      }
    });
  }
});
