Page({
  data: {
    exportItems: [
      {
        title: '年度健康摘要 PDF',
        desc: '导出当前成员的年度体检摘要、异常项与趋势结论'
      },
      {
        title: '指标明细 Excel',
        desc: '导出结构化指标原始数据，便于进一步分析和备份'
      }
    ]
  },
  onLoad() {
    wx.setNavigationBarTitle({
      title: '数据导出'
    });
  },
  exportFile(event) {
    const { title } = event.currentTarget.dataset;
    wx.showToast({
      title: `${title}已加入导出队列`,
      icon: 'none'
    });
  }
});
