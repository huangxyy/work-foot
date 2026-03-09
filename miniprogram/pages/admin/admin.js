const api = require('../../utils/api');
const app = getApp();

Page({
  data: {
    date: '',
    summary: null,
    loading: true,
    showModal: false,
    modalName: '',
    modalScreenshots: [],
    screenshotLoading: false,
    baseUrl: ''
  },

  onLoad() {
    if (!app.checkLogin()) return;
    const userInfo = app.globalData.userInfo;
    if (!userInfo || userInfo.role !== 'admin') {
      wx.showToast({ title: '无管理员权限', icon: 'none' });
      wx.navigateBack();
      return;
    }

    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');

    this.setData({
      date: `${y}-${m}-${d}`,
      baseUrl: app.globalData.baseUrl
    });
    this.loadSummary();
  },

  async loadSummary() {
    this.setData({ loading: true });
    try {
      const data = await api.getDailySummary(this.data.date);
      this.setData({ summary: data });
    } catch (err) {
      wx.showToast({ title: err.message || '获取数据失败', icon: 'none' });
    } finally {
      this.setData({ loading: false });
    }
  },

  onDateChange(e) {
    this.setData({ date: e.detail.value });
    this.loadSummary();
  },

  prevDay() {
    const d = new Date(this.data.date);
    d.setDate(d.getDate() - 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    this.setData({ date: `${y}-${m}-${day}` });
    this.loadSummary();
  },

  nextDay() {
    const d = new Date(this.data.date);
    d.setDate(d.getDate() + 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    this.setData({ date: `${y}-${m}-${day}` });
    this.loadSummary();
  },

  async viewScreenshots(e) {
    const checkinId = e.currentTarget.dataset.checkinId;
    const name = e.currentTarget.dataset.name;
    this.setData({ showModal: true, modalName: name, screenshotLoading: true, modalScreenshots: [] });

    try {
      const data = await api.getAdminScreenshots(checkinId);
      this.setData({ modalScreenshots: data.screenshots });
    } catch (err) {
      wx.showToast({ title: '获取截图失败', icon: 'none' });
    } finally {
      this.setData({ screenshotLoading: false });
    }
  },

  previewModalImage(e) {
    const url = e.currentTarget.dataset.url;
    const urls = this.data.modalScreenshots.map(s => this.data.baseUrl + '/uploads/' + s.filename);
    wx.previewImage({ current: url, urls });
  },

  closeModal() {
    this.setData({ showModal: false });
  },

  goBack() {
    wx.navigateBack({
      fail() {
        wx.switchTab({ url: '/pages/checkin/checkin' });
      }
    });
  }
});
