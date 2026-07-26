var membership = require('../../services/membership');

Page({
  data: {
    expanded: '',
    hasChronicPackage: false,
    reminderItems: [
      {
        key: 'review',
        title: '复查计划',
        desc: '针对异常指标安排复查时间轴',
        enabled: true
      },
      {
        key: 'follow',
        title: '随访提醒',
        desc: '定期提醒家人关注指标变化',
        enabled: true
      },
      {
        key: 'annual',
        title: '年度体检',
        desc: '每年固定时间提醒安排体检',
        enabled: false
      }
    ]
  },

  onLoad: function () {
    wx.setNavigationBarTitle({
      title: '复查与随访'
    });
    this.setData({ hasChronicPackage: membership.can('chronicPackage') });
  },

  onSwitchChange: function (event) {
    var index = Number(event.currentTarget.dataset.index);
    var value = event.detail.value;
    var data = {};
    data['reminderItems[' + index + '].enabled'] = value;
    this.setData(data);
  },

  onToggleTimeline: function (event) {
    var key = event.currentTarget.dataset.key;
    this.setData({
      expanded: this.data.expanded === key ? '' : key
    });
  },

  saveSettings: function () {
    wx.showToast({
      title: '设置已保存',
      icon: 'success'
    });
  },

  buyChronicPackage: function () {
    wx.navigateTo({ url: '/pages/member/pay/index?planId=chronic_pack&planName=慢病长期随访包&price=39.9' });
  }
});
