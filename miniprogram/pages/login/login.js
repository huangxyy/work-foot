const api = require('../../utils/api');
const app = getApp();

Page({
  data: {
    username: '',
    password: '',
    loading: false,
    error: ''
  },

  onUsernameInput(e) {
    this.setData({ username: e.detail.value });
  },

  onPasswordInput(e) {
    this.setData({ password: e.detail.value });
  },

  async handleLogin() {
    const { username, password } = this.data;
    if (!username || !password) {
      this.setData({ error: '请输入用户名和密码' });
      return;
    }

    this.setData({ loading: true, error: '' });

    try {
      const data = await api.login(username, password);
      app.setLoginInfo(data.token, data.user);

      if (data.user.role === 'admin') {
        wx.redirectTo({ url: '/pages/admin/admin' });
      } else {
        wx.switchTab({ url: '/pages/checkin/checkin' });
      }
    } catch (err) {
      this.setData({ error: err.message || '登录失败' });
    } finally {
      this.setData({ loading: false });
    }
  }
});
