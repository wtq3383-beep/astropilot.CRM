var membership = require('../../services/membership');
var referral = require('../../services/referral');
var exportService = require('../../services/export');

Page({
  data: {
    isVip: false,
    levelName: '免费版',
    expireText: '',
    usage: {
      ocrUsed: 0,
      ocrLimit: 3,
      aiUsed: 0,
      aiLimit: 0,
      cloudUsed: false
      ,
      pdfRemaining: 2
    },
    plans: [],
    addons: [],
    rewardDays: 7
  },

  onShow: function () {
    var isVip = membership.isVip();
    var plans = membership.getAllPlans();
    var rewardDays = referral.getRewardDays();

    var usage = {
      ocrUsed: membership.getUsage('ocrBatch'),
      ocrLimit: membership.getLimit('ocrBatch'),
      aiUsed: membership.getUsage('aiAnalysis'),
      aiLimit: membership.getLimit('aiAnalysis'),
      cloudUsed: membership.can('cloudStorage')
      ,
      pdfRemaining: exportService.getRemaining('pdf')
    };

    /* 格式化显示 */
    Object.keys(usage).forEach(function (k) {
      if (usage[k] === Infinity) usage[k] = '∞';
    });

    this.setData({
      isVip: isVip,
      levelName: membership.getLevelName(),
      expireText: membership.getMemberExpireText(),
      usage: usage,
      plans: plans,
      addons: membership.getAddons(),
      rewardDays: rewardDays
    });
  },

  onSelectPlan: function (e) {
    var plan = e.detail.plan;
    wx.navigateTo({
      url: '/pages/member/pay/index?planId=' + plan.id + '&planName=' + encodeURIComponent(plan.name) + '&price=' + plan.price
    });
  },

  goInvite: function () {
    wx.navigateTo({ url: '/pages/member/invite/index' });
  },

  onBuyAddon: function (event) {
    var product = event.currentTarget.dataset.product;
    if (!product) return;
    wx.navigateTo({
      url: '/pages/member/pay/index?planId=' + product.id + '&planName=' + encodeURIComponent(product.name) + '&price=' + product.price
    });
  }
});
