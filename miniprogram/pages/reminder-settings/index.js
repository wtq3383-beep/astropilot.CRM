Page({
  data: {
    reminderItems: [
      {
        key: 'annualCheck',
        title: '年度体检提醒',
        desc: '每年固定时间提醒安排体检',
        enabled: true
      },
      {
        key: 'reviewCheck',
        title: '复查提醒',
        desc: '针对持续异常指标进行复查通知',
        enabled: true
      },
      {
        key: 'ocrResult',
        title: 'OCR 识别完成提醒',
        desc: '报告识别和校对结果完成后提醒查看',
        enabled: false
      }
    ]
  },
  onLoad() {
    wx.setNavigationBarTitle({
      title: '提醒设置'
    });
  },
  onSwitchChange(event) {
    const index = Number(event.currentTarget.dataset.index);
    const value = event.detail.value;
    this.setData({
      [`reminderItems[${index}].enabled`]: value
    });
  },
  saveSettings() {
    wx.showToast({
      title: '设置已保存',
      icon: 'success'
    });
  }
});
