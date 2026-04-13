const reportService = require('../../services/report');

Page({
  data: {
    reports: [],
    profileName: '',
    loading: true,
    error: ''
  },
  onShow() {
    this.setData({
      loading: true,
      error: ''
    });
    Promise.all([reportService.getReports(), reportService.getProfiles()]).then(([reports, profiles]) => {
      const profile = profiles.find((item) => item.id === reportService.getActiveProfileId());
      this.setData({
        reports,
        profileName: profile ? profile.name : '当前成员',
        loading: false
      });
    }).catch(() => {
      this.setData({
        loading: false,
        error: '报告列表加载失败，请稍后重试'
      });
    });
  },
  openDetail(event) {
    const { id } = event.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/report-detail/index?id=${id}`
    });
  },
  goUpload() {
    wx.navigateTo({
      url: '/pages/upload/index'
    });
  }
});
