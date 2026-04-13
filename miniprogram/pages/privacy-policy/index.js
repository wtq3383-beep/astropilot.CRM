Page({
  onLoad() {
    wx.setNavigationBarTitle({
      title: '隐私政策'
    });
  },
  goBack() {
    wx.navigateBack({
      delta: 1
    });
  }
});
