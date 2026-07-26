var membership = require('../../services/membership');

Page({
  data: {},

  onShow: function () {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 2 });
    }
  },

  onAsk: function (e) {
    var q = e.currentTarget.dataset.q;
    var hasMemberQuota = membership.can('aiAnalysis') &&
      (membership.getLimit('aiAnalysis') === Infinity || membership.getUsage('aiAnalysis') < membership.getLimit('aiAnalysis'));
    if (!hasMemberQuota && !membership.consumeEntitlement('aiAnalysis', 1)) {
      wx.showModal({
        title: '解锁 AI 深度解读',
        content: '购买10次解读包，或开通会员获得每日/无限解读额度。',
        confirmText: '查看解读包',
        success: function (result) {
          if (result.confirm) wx.navigateTo({ url: '/pages/member/pay/index?planId=ai_pack&planName=AI深度报告解读包&price=9.9' });
        }
      });
      return;
    }
    if (hasMemberQuota) membership.incrementUsage('aiAnalysis');
    wx.showModal({
      title: 'AI 健康助手',
      content: q + '\n\nAI 对话功能即将上线。',
      showCancel: false
    });
  }
});
