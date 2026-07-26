const reportService = require('../../services/report');
const membership = require('../../services/membership');

Page({
  data: {
    indicatorName: '',
    trend: [],
    latestPoint: null,
    loading: true,
    error: ''
    ,
    hasAdvancedTrend: false
  },

  onShow: function () {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 3 });
    }
  },

  onLoad(options) {
    const indicatorName = options.name || '空腹血糖';
    wx.setNavigationBarTitle({
      title: `${indicatorName}趋势`
    });
    this.setData({ hasAdvancedTrend: membership.isVip() || membership.can('trendPackage') });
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
  },

  buyTrendPackage() {
    wx.navigateTo({ url: '/pages/member/pay/index?planId=trend_pack&planName=长期趋势分析包&price=12.9' });
  }
});
