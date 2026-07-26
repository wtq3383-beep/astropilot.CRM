var payment = require('../../../services/payment');

Page({
  data: {
    planId: '',
    planName: '',
    price: 0,
    paying: false
  },

  onLoad: function (options) {
    this.setData({
      planId: options.planId || '',
      planName: decodeURIComponent(options.planName || ''),
      price: parseFloat(options.price) || 0
    });
  },

  onPay: function () {
    if (this.data.paying) return;
    this.setData({ paying: true });

    var self = this;
    payment.pay(this.data.planId).then(function () {
      self.setData({ paying: false });
      wx.showToast({ title: '支付成功', icon: 'success' });
      setTimeout(function () {
        wx.navigateBack();
      }, 1500);
    }).catch(function (err) {
      self.setData({ paying: false });
      if (err && err.message !== '用户取消支付') {
        wx.showToast({ title: (err && err.message) || '支付失败', icon: 'none' });
      }
    });
  }
});
