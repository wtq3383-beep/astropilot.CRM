var reportStore = require('../../utils/reports');

function buildReportView(report) {
  if (!report) return null;
  var indicators = (report.indicators || []).map(function (item) {
    return Object.assign({}, item, {
      statusClass: item.abnormal ? 'status-warn' : 'status-ok',
      rangeText: item.range ? '参考范围 ' + item.range : '参考范围待确认',
      trend: item.trend || '已纳入长期观察'
    });
  });
  return Object.assign({}, report, {
    indicators: indicators,
    summary: report.abnormalCount ? '发现' + report.abnormalCount + '项异常指标，已生成复查计划。' : '本次报告未发现异常指标。',
    tags: report.abnormalCount ? ['异常指标', '需复查'] : ['已归档', '正常'],
    statusClass: report.riskLevel === 'high' ? 'kd-risk-high' : report.riskLevel === 'medium' ? 'kd-risk-medium' : 'kd-risk-low'
  });
}

Page({
  data: {
    report: null,
    loading: true,
    error: ''
  },

  onLoad: function (options) {
    var report = buildReportView(reportStore.findReport(options.id));
    wx.setNavigationBarTitle({
      title: report ? report.year + ' 报告详情' : '报告详情'
    });
    this.setData({
      report: report,
      loading: false,
      error: report ? '' : '报告详情加载失败'
    });
  },

  openTrend: function (event) {
    var name = event.currentTarget.dataset.name;
    wx.navigateTo({
      url: '/pages/trend/index?name=' + encodeURIComponent(name)
    });
  }
});
