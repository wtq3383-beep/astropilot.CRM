Page({
  data: {
    list: [
      {
        id: 'r_2026_self',
        hospital: '上海嘉会体检中心',
        checkDate: '2026-03-18',
        abnormalCount: 3,
        totalChecks: 5,
        riskLevel: 'medium',
        riskLabel: '中风险',
        summary: '本次存在 3 项异常，血脂较去年改善，空腹血糖略有上升。'
      },
      {
        id: 'r_2025_self',
        hospital: '上海嘉会体检中心',
        checkDate: '2025-03-22',
        abnormalCount: 4,
        totalChecks: 5,
        riskLevel: 'medium',
        riskLabel: '中风险',
        summary: '血脂和尿酸偏高，建议控制饮食并保持运动。'
      }
    ]
  },

  onShow: function () {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 1 });
    }
  },

  openDetail: function (e) {
    var id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pages/report-detail/index?id=' + id });
  },

  goUpload: function () {
    wx.navigateTo({ url: '/pages/upload/index' });
  }
});
