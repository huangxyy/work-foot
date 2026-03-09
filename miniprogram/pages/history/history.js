const api = require('../../utils/api');
const app = getApp();

Page({
  data: {
    checkins: [],
    total: 0,
    page: 1,
    totalPages: 1,
    loading: true,
    expandedDate: null,
    expandedScreenshots: [],
    baseUrl: ''
  },

  onShow() {
    if (!app.checkLogin()) return;
    this.setData({ baseUrl: app.globalData.baseUrl });
    this.loadHistory();
  },

  async loadHistory() {
    this.setData({ loading: true });
    try {
      const data = await api.getHistory(this.data.page);
      this.setData({
        checkins: data.checkins,
        total: data.total,
        totalPages: Math.ceil(data.total / 20)
      });
    } catch (err) {
      console.error('获取历史记录失败', err);
    } finally {
      this.setData({ loading: false });
    }
  },

  async toggleExpand(e) {
    const date = e.currentTarget.dataset.date;
    if (this.data.expandedDate === date) {
      this.setData({ expandedDate: null, expandedScreenshots: [] });
      return;
    }

    this.setData({ expandedDate: date, expandedScreenshots: [] });
    try {
      const data = await api.getScreenshots(date);
      this.setData({ expandedScreenshots: data.screenshots });
    } catch (err) {
      console.error('获取截图失败', err);
    }
  },

  previewImage(e) {
    const url = e.currentTarget.dataset.url;
    const urls = this.data.expandedScreenshots.map(s => this.data.baseUrl + '/uploads/' + s.filename);
    wx.previewImage({ current: url, urls });
  },

  prevPage() {
    if (this.data.page <= 1) return;
    this.setData({ page: this.data.page - 1 });
    this.loadHistory();
  },

  nextPage() {
    if (this.data.page >= this.data.totalPages) return;
    this.setData({ page: this.data.page + 1 });
    this.loadHistory();
  }
});
