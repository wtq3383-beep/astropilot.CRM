var referral = require('../../../services/referral');

Page({
  data: {
    inviteCode: '',
    rewardDays: 7,
    records: []
  },

  onShow: function () {
    var records = referral.getInviteRecord().map(function (r) {
      var d = new Date(r.time);
      return {
        time: r.time,
        timeText: (d.getMonth() + 1) + '月' + d.getDate() + '日 ' +
          String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'),
        rewarded: r.rewarded
      };
    });

    this.setData({
      inviteCode: referral.getInviteCode(),
      rewardDays: referral.getRewardDays(),
      records: records
    });
  },

  onCopyCode: function () {
    wx.setClipboardData({
      data: this.data.inviteCode,
      success: function () {
        wx.showToast({ title: '邀请码已复制', icon: 'success' });
      }
    });
  },

  onShare: function () {
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    });
    wx.showToast({ title: '请点击右上角分享', icon: 'none' });
  },

  onClaimReward: function (e) {
    var index = e.currentTarget.dataset.index;
    var self = this;
    referral.claimReward(index).then(function (res) {
      wx.showToast({ title: '已领取 ' + res.days + ' 天会员', icon: 'success' });
      self.onShow();
    }).catch(function (err) {
      wx.showToast({ title: (err && err.message) || '领取失败', icon: 'none' });
    });
  },

  onGroupBuy: function () {
    wx.showModal({
      title: '拼团购买',
      content: '3人拼团年度会员，每人仅需 ¥118（原价 ¥168）。邀请2位好友一起开通即可享受优惠。',
      confirmText: '发起拼团',
      success: function (res) {
        if (res.confirm) {
          wx.navigateTo({ url: '/pages/member/pay/index?planId=annual_group&planName=年度会员(拼团)&price=118' });
        }
      }
    });
  },

  onShareAppMessage: function () {
    return {
      title: '康档管家 · 家庭健康档案管理',
      path: '/pages/index/index?invite=' + this.data.inviteCode,
      imageUrl: ''
    };
  }
});
