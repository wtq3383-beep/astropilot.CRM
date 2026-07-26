Component({
  data: {
    selected: 0,
    list: [
      { pagePath: '/pages/index/index', text: '首页' },
      { pagePath: '/pages/reports/index', text: '报告归档' },
      { pagePath: '/pages/family/index', text: '家庭档案' },
      { pagePath: '/pages/profile/index', text: '我的设置' }
    ]
  },

  methods: {
    switchTab: function (e) {
      var index = e.currentTarget.dataset.index;
      var path = e.currentTarget.dataset.path;

      if (this.data.selected === index) {
        return;
      }

      wx.switchTab({
        url: path
      });
    }
  }
});
