Page({
  data: {},
  onLoad() {
    wx.setNavigationBarTitle({
      title: '隐私与安全'
    });
  },
  openPage(url) {
    wx.navigateTo({
      url
    });
  },
  openIsolation() {
    this.openPage('/pages/privacy-isolation/index');
  },
  openAccessControl() {
    this.openPage('/pages/privacy-access/index');
  },
  openLogoutCard() {
    this.openPage('/pages/privacy-logout/index');
  },
  handleLogout() {
    this.openPage('/pages/privacy-logout/index');
  }
});
