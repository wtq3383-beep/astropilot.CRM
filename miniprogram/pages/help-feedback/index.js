Page({
  onLoad() {
    wx.setNavigationBarTitle({
      title: '帮助与反馈'
    });
  },
  showFeedbackTip() {
    wx.showModal({
      title: '帮助与反馈',
      content: '当前为演示页面，后续可在这里接入客服、意见反馈和常见问题。',
      showCancel: false
    });
  }
});
