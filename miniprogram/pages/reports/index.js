var memberStore = require('../../utils/members');
var adminStore = require('../../utils/admin');
var reportStore = require('../../utils/reports');
var nav = require('../../utils/navigate');
var permissions = require('../../utils/permissions');

var TAB_PAGES = {
  '/pages/index/index': true,
  '/pages/reports/index': true,
  '/pages/family/index': true,
  '/pages/profile/index': true
};

function openPage(url, title) {
  var action = TAB_PAGES[url] ? nav.switchTab : nav.to;
  action(url, { title: '页面加载中', failText: title ? title + '暂不可用' : '页面暂不可用' });
}

function buildMemberMap(members) {
  var map = {};
  members.forEach(function (item) {
    map[String(item.id)] = item.name || item.displayName || '家庭成员';
  });
  return map;
}

function syncReportMemberNames(reports, members) {
  var memberMap = buildMemberMap(members);
  return reports.map(function (item) {
    var report = Object.assign({}, item);
    report.memberName = memberMap[String(report.memberId)] || report.memberName || '家庭成员';
    report.indicatorCount = report.indicators && report.indicators.length || 0;
    report.statusClass = report.riskLevel === 'high' ? 'kd-risk-high' : report.riskLevel === 'medium' ? 'kd-risk-medium' : 'kd-risk-low';
    return report;
  });
}

Page({
  data: {
    members: [],
    reports: [],
    hasReports: false,
    activeFilter: 'all',
    stats: {
      total: 0,
      risk: 0,
      normal: 0
    },
    canUseOcr: true
  },

  onLoad: function () {
    wx.setNavigationBarTitle({
      title: '报告归档'
    });
  },

  onShow: function () {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 1
      });
    }
    this.loadReports();
  },

  onPullDownRefresh: function () {
    this.loadReports();
    wx.stopPullDownRefresh();
  },

  loadReports: function () {
    var adminInfo = adminStore.readAdminProfile();
    var members = adminStore.syncAdminToMembers(memberStore.readMembers(), adminInfo);
    members = memberStore.saveMembers(members);
    var reports = syncReportMemberNames(reportStore.readReports(), members);
    var risk = reports.filter(function (item) {
      return Number(item.abnormalCount || 0) > 0 || item.riskLevel === 'high';
    }).length;
    var activeFilter = this.data.activeFilter;
    var visibleReports = reports.filter(function (item) {
      if (activeFilter === 'risk') return Number(item.abnormalCount || 0) > 0 || item.riskLevel === 'high';
      return true;
    });

    this.setData({
      members: members,
      reports: visibleReports,
      hasReports: reports.length > 0,
      stats: {
        total: reports.length,
        risk: risk,
        normal: reports.length - risk
      },
      canUseOcr: permissions.can('useOcr')
    });
  },

  onFilterTap: function (event) {
    this.setData({
      activeFilter: event.currentTarget.dataset.filter || 'all'
    });
    this.loadReports();
  },

  openDetail: function (event) {
    var id = event.currentTarget.dataset.id;
    if (!id) {
      wx.showToast({
        title: '报告暂不可用',
        icon: 'none'
      });
      return;
    }
    openPage('/pages/report-detail/index?id=' + encodeURIComponent(id), '报告详情');
  },

  goUpload: function () {
    if (!permissions.can('useOcr')) return;
    openPage('/pages/upload/index', '上传报告');
  },

  goFamily: function () {
    openPage('/pages/family/index', '家庭档案');
  }
});
