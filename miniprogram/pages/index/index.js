const reportService = require('../../services/report');

Page({
  data: {
    dashboard: null,
    profileOptions: [],
    statCards: [],
    quickActions: [
      {
        key: 'upload',
        iconText: 'UP',
        title: '上传报告',
        desc: '支持图片、PDF 与 OCR 自动识别'
      },
      {
        key: 'analysis',
        iconText: 'AN',
        title: '健康分析',
        desc: '查看变好、变坏与持续异常项目'
      },
      {
        key: 'reports',
        iconText: 'RP',
        title: '报告列表',
        desc: '查看全部报告与 OCR 校对状态'
      },
      {
        key: 'family',
        iconText: 'FM',
        title: '家庭档案',
        desc: '切换家人视角并管理成员信息'
      }
    ],
    reminderCards: [],
    loading: true,
    error: ''
  },
  onShow() {
    this.loadData();
  },
  loadData() {
    this.setData({
      loading: true,
      error: ''
    });
    Promise.all([reportService.getDashboard(), reportService.getProfiles()]).then(([dashboard, profileOptions]) => {
      const statCards = [
        { key: 'reports', iconText: 'RP', label: '历年报告', value: dashboard.stats.totalReports },
        { key: 'abnormal', iconText: 'AL', label: '本次异常项', value: dashboard.stats.abnormalCount },
        { key: 'better', iconText: 'UP', label: '改善指标', value: dashboard.stats.betterCount },
        { key: 'reminders', iconText: 'NT', label: '待处理提醒', value: dashboard.stats.reminders }
      ];
      const reminderCards = (dashboard.reminders || []).map((item, index) => ({
        id: `reminder_${index}`,
        text: item,
        actionText: index === 0 ? '查看详情' : '稍后处理'
      }));

      this.setData({
        dashboard,
        profileOptions,
        statCards,
        reminderCards,
        loading: false
      });
    }).catch(() => {
      this.setData({
        loading: false,
        error: '首页数据加载失败，请稍后重试'
      });
    });
  },
  onProfileChange(event) {
    const profileId = event.currentTarget.dataset.id;
    reportService.setActiveProfileId(profileId);
    this.loadData();
  },
  goUpload() {
    wx.navigateTo({
      url: '/pages/upload/index'
    });
  },
  goAnalysis() {
    wx.navigateTo({
      url: '/pages/analysis/index'
    });
  },
  goReports() {
    wx.switchTab({
      url: '/pages/reports/index'
    });
  },
  goFamily() {
    wx.switchTab({
      url: '/pages/family/index'
    });
  },
  onQuickActionTap(event) {
    const { key } = event.currentTarget.dataset;
    if (key === 'upload') {
      this.goUpload();
      return;
    }
    if (key === 'analysis') {
      this.goAnalysis();
      return;
    }
    if (key === 'reports') {
      this.goReports();
      return;
    }
    this.goFamily();
  },
  goDetail() {
    const latestReport = this.data.dashboard && this.data.dashboard.latestReport;
    if (!latestReport) return;
    wx.navigateTo({
      url: `/pages/report-detail/index?id=${latestReport.id}`
    });
  },
  handleReminderAction(event) {
    const { index } = event.currentTarget.dataset;
    if (index === 0) {
      this.goAnalysis();
      return;
    }
    wx.showToast({
      title: '已加入待办',
      icon: 'success'
    });
  }
});
