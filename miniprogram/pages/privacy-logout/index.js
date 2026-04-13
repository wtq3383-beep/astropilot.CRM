Page({
  onLoad() {
    wx.setNavigationBarTitle({
      title: '账号注销'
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
  },
  confirmLogout() {
    wx.showModal({
      title: '账号注销',
      content: '当前为演示页面，后续可在这里接入账号注销申请、数据删除流程和结果通知。',
      showCancel: false
    });
  }
});
