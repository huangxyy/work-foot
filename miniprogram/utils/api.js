const app = getApp();

function request(url, method = 'GET', data = {}) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: app.globalData.baseUrl + url,
      method,
      data,
      header: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + app.globalData.token
      },
      success(res) {
        if (res.statusCode === 401) {
          app.logout();
          reject(new Error('未登录'));
          return;
        }
        if (res.statusCode >= 400) {
          reject(new Error(res.data.error || '请求失败'));
          return;
        }
        resolve(res.data);
      },
      fail(err) {
        reject(new Error('网络错误'));
      }
    });
  });
}

function uploadFile(filePath) {
  return new Promise((resolve, reject) => {
    wx.uploadFile({
      url: app.globalData.baseUrl + '/api/checkin/upload',
      filePath,
      name: 'screenshots',
      header: {
        'Authorization': 'Bearer ' + app.globalData.token
      },
      success(res) {
        if (res.statusCode >= 400) {
          reject(new Error('上传失败'));
          return;
        }
        resolve(JSON.parse(res.data));
      },
      fail(err) {
        reject(new Error('上传失败'));
      }
    });
  });
}

module.exports = {
  // Auth
  login: (username, password) => request('/api/auth/login', 'POST', { username, password }),

  // Checkin
  punch: (task_desc) => request('/api/checkin/punch', 'POST', { task_desc }),
  updateTask: (task_desc) => request('/api/checkin/update-task', 'POST', { task_desc }),
  getToday: () => request('/api/checkin/today'),
  getHistory: (page) => request('/api/checkin/history?page=' + page),
  getScreenshots: (date) => request('/api/checkin/screenshots/' + date),
  uploadFile,

  // Admin
  getDailySummary: (date) => request('/api/admin/daily-summary?date=' + date),
  getAdminScreenshots: (checkinId) => request('/api/admin/screenshots/' + checkinId),
};
