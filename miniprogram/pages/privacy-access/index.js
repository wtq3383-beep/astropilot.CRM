Page({
  onLoad() {
    wx.setNavigationBarTitle({
      title: '访问控制'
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
