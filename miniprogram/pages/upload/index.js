const reportService = require('../../services/report');

Page({
  data: {
    profiles: [],
    profileIndex: 0,
    form: {
      profileName: '我自己',
      checkDate: '2026-04-12',
      hospital: '',
      tags: '年度体检',
      remark: ''
    },
    recognized: false,
    loading: false,
    pageLoading: true,
    error: '',
    previewIndicators: [
      { name: '空腹血糖', value: '6.1', unit: 'mmol/L', confidence: '92%' },
      { name: '总胆固醇', value: '5.0', unit: 'mmol/L', confidence: '95%' },
      { name: '尿酸', value: '445', unit: 'umol/L', confidence: '88%' }
    ]
  },
  onShow() {
    this.loadProfiles();
  },
  loadProfiles() {
    this.setData({
      pageLoading: true,
      error: ''
    });
    reportService.getProfiles().then((profiles) => {
      const activeId = reportService.getActiveProfileId();
      const profileIndex = Math.max(profiles.findIndex((item) => item.id === activeId), 0);
      this.setData({
        profiles,
        profileIndex,
        'form.profileName': profiles[profileIndex] ? profiles[profileIndex].displayName : '我自己',
        pageLoading: false
      });
    }).catch(() => {
      this.setData({
        pageLoading: false,
        error: '上传页初始化失败，请稍后重试'
      });
    });
  },
  onInput(event) {
    const { field } = event.currentTarget.dataset;
    this.setData({
      [`form.${field}`]: event.detail.value
    });
  },
  onProfileChange(event) {
    const profileIndex = Number(event.detail.value);
    const target = this.data.profiles[profileIndex];
    this.setData({
      profileIndex,
      'form.profileName': target ? target.displayName : this.data.form.profileName
    });
    if (target) {
      reportService.setActiveProfileId(target.id);
    }
  },
  onDateChange(event) {
    this.setData({
      'form.checkDate': event.detail.value
    });
  },
  chooseImage() {
    wx.showToast({
      title: '这里预留图片上传接入点',
      icon: 'none'
    });
  },
  choosePdf() {
    wx.showToast({
      title: '这里预留 PDF 上传接入点',
      icon: 'none'
    });
  },
  recognize() {
    this.setData({ loading: true });
    reportService.createOcrTask({
      form: this.data.form
    }).then((result) => {
      this.setData({
        recognized: true,
        loading: false
      });
      wx.navigateTo({
        url: `/pages/ocr-review/index?taskId=${result.taskId || 'mock_task_001'}`
      });
    }).catch(() => {
      this.setData({ loading: false });
      wx.showToast({
        title: 'OCR 任务创建失败',
        icon: 'none'
      });
    });
  },
  saveDraft() {
    wx.showToast({
      title: '已保存草稿',
      icon: 'success'
    });
  }
});
