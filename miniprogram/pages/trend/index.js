const reportService = require('../../services/report');

Page({
  data: {
    indicatorName: '',
    trend: [],
    latestPoint: null,
    loading: true,
    error: ''
  },
  onLoad(options) {
    const indicatorName = options.name || '空腹血糖';
    wx.setNavigationBarTitle({
      title: `${indicatorName}趋势`
    });
    reportService.getTrend(indicatorName).then((trend) => {
      const latestPoint = trend.length ? trend[trend.length - 1] : null;
      this.setData({
        indicatorName,
        trend,
        latestPoint,
        loading: false
      });
    }).catch(() => {
      this.setData({
        loading: false,
        error: '趋势数据加载失败'
      });
    });
  }
});
