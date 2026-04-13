const reportService = require('../../services/report');

Page({
  data: {
    report: null,
    loading: true,
    error: ''
  },
  onLoad(options) {
    reportService.getReportDetail(options.id).then((report) => {
      wx.setNavigationBarTitle({
        title: report ? `${report.year} 报告详情` : '报告详情'
      });
      this.setData({
        report,
        loading: false
      });
    }).catch(() => {
      this.setData({
        loading: false,
        error: '报告详情加载失败'
      });
    });
  },
  openTrend(event) {
    const { name } = event.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/trend/index?name=${name}`
    });
  }
});
