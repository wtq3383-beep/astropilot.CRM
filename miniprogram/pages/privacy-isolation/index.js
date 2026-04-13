Page({
  onLoad() {
    wx.setNavigationBarTitle({
      title: '数据隔离'
    });
  },
  goBackCenter() {
    wx.navigateBack({
      delta: 1
    });
  },
  showPolicyNote() {
    wx.navigateTo({
      url: '/pages/privacy-policy/index'
    });
  }
});
