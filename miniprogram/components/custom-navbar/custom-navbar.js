Component({
  properties: {
    title: {
      type: String,
      value: '康档管家'
    },
    showBack: {
      type: Boolean,
      value: false
    }
  },

  data: {
    statusBarHeight: 0,
    navHeight: 44
  },

  lifetimes: {
    attached: function () {
      var systemInfo = wx.getSystemInfoSync();
      this.setData({
        statusBarHeight: systemInfo.statusBarHeight || 0
      });
    }
  },

  methods: {
    onBack: function () {
      wx.navigateBack({
        fail: function () {
          wx.switchTab({
            url: '/pages/index/index'
          });
        }
      });
    }
  }
});
