Page({
  data: {
    profileSummary: {
      name: '康档用户',
      desc: '统一管理个人档案、提醒、导出与隐私安全设置。',
      status: '点击进入个人信息页'
    },
    menuList: [
      {
        key: 'reminders',
        iconText: 'NT',
        title: '提醒设置',
        desc: '配置年度体检与复查提醒',
        badge: '通知',
        url: '/pages/reminder-settings/index'
      },
      {
        key: 'export',
        iconText: 'EX',
        title: '数据导出',
        desc: '导出 PDF 或 Excel 健康摘要',
        badge: '导出',
        url: '/pages/data-export/index'
      },
      {
        key: 'privacy',
        iconText: 'PV',
        title: '隐私与安全',
        desc: '查看数据隔离与账号注销说明',
        badge: '合规',
        url: '/pages/privacy-security/index'
      },
      {
        key: 'help',
        iconText: 'FB',
        title: '帮助与反馈',
        desc: '问题反馈、使用帮助与常见问题',
        badge: '支持',
        url: '/pages/help-feedback/index'
      },
      {
        key: 'about',
        iconText: 'AB',
        title: '关于我们',
        desc: '了解产品定位、版本信息与联系方式',
        badge: '品牌',
        url: '/pages/about-us/index'
      }
    ]
  }
});
