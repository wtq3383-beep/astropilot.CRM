var membership = require('../../services/membership');

Component({
  properties: {
    visible: { type: Boolean, value: false },
    title: { type: String, value: '功能需要会员权限' },
    desc: { type: String, value: '升级会员即可解锁完整导出功能。' }
  },

  data: {
    plans: []
  },

  lifetimes: {
    attached: function () {
      this.setData({ plans: membership.getAllPlans() });
    }
  },

  methods: {
    onClose: function () {
      this.triggerEvent('close');
    },
    noop: function () {},
    onUpgrade: function () {
      this.triggerEvent('upgrade');
      wx.navigateTo({ url: '/pages/member/index' });
      this.triggerEvent('close');
    }
  }
});
