const reportService = require('../../services/report');

Page({
  data: {
    taskId: '',
    baseInfo: null,
    indicators: [],
    saving: false
  },

  onLoad(options) {
    const taskId = options.taskId || 'mock_task_001';
    wx.setNavigationBarTitle({
      title: 'OCR 校对'
    });
    this.setData({ taskId });
    reportService.getOcrTask(taskId).then((result) => {
      this.setData({
        baseInfo: result.baseInfo,
        indicators: result.indicators
      });
    });
  },

  onBaseInput(event) {
    const { field } = event.currentTarget.dataset;
    this.setData({
      [`baseInfo.${field}`]: event.detail.value
    });
  },

  onIndicatorInput(event) {
    const { index, field } = event.currentTarget.dataset;
    this.setData({
      [`indicators[${index}].${field}`]: event.detail.value
    });
  },

  confirmSave() {
    this.setData({ saving: true });
    reportService.confirmOcrTask(this.data.taskId, {
      baseInfo: this.data.baseInfo,
      indicators: this.data.indicators
    }).then(() => {
      wx.showToast({
        title: 'OCR 校对已确认',
        icon: 'success'
      });
      setTimeout(() => {
        wx.switchTab({
          url: '/pages/reports/index'
        });
      }, 400);
    }).catch(() => {
      this.setData({ saving: false });
      wx.showToast({
        title: '保存失败',
        icon: 'none'
      });
    });
  }
});
