var memberStore = require('../../utils/members');
var adminStore = require('../../utils/admin');
var userStorage = require('../../utils/userStorage');
var nav = require('../../utils/navigate');
var membership = require('../../services/membership');
var cloud = require('../../services/cloud');
var permissions = require('../../utils/permissions');

var TAB_PAGES = {
  '/pages/index/index': true,
  '/pages/reports/index': true,
  '/pages/family/index': true,
  '/pages/profile/index': true
};

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function readStorageArray(keys) {
  for (var i = 0; i < keys.length; i++) {
    try {
      var value = wx.getStorageSync(keys[i]);
      if (Array.isArray(value)) return value;
      if (value && Array.isArray(value.value)) return value.value;
    } catch (error) {
      return [];
    }
  }
  return [];
}

function countRiskReports(reports) {
  return safeArray(reports).filter(function (item) {
    return Number(item.abnormalCount || 0) > 0 || item.riskLevel === 'high';
  }).length;
}

function openPage(url, title) {
  var action = TAB_PAGES[url] ? nav.switchTab : nav.to;
  action(url, { title: '页面加载中', failText: title ? title + '暂不可用' : '页面暂不可用' });
}

Page({
  data: {
    members: [],
    reports: [],
    hasProfile: false,
    isAdmin: true,
    canExportReports: true,
    userInfo: {
      name: 'linda',
      role: '家庭健康管理员',
      avatar: '/assets/logo.png',
      phone: ''
    },
    stats: {
      family: 0,
      report: 0,
      risk: 0
    },
    memberInfo: '免费版 · 基础功能',
    isVip: false,
    lastSyncText: '从未同步'
  },

  onLoad: function () {
    wx.setNavigationBarTitle({
      title: '我的'
    });
  },

  onShow: function () {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 3
      });
    }
    this.loadProfileStats();
    this.loadMemberStatus();
  },

  loadMemberStatus: function () {
    this.setData({
      memberInfo: membership.getMemberExpireText(),
      isVip: membership.isVip(),
      lastSyncText: cloud.formatSyncTime(cloud.getLastSyncTime())
    });
  },

  onPullDownRefresh: function () {
    this.loadProfileStats();
    wx.stopPullDownRefresh();
  },

  loadProfileStats: function () {
    var u = userStorage.getUser();
    var adminInfo = adminStore.readAdminProfile();
    var members = adminStore.syncAdminToMembers(memberStore.readMembers(), adminInfo);
    members = memberStore.saveMembers(members);
    var reports = readStorageArray(['local_reports', 'reports', 'report_list', 'reports_cache']);
    var riskCount = countRiskReports(reports);

    this.setData({
      members: members,
      reports: reports,
      hasProfile: members.length > 0,
      isAdmin: true,
      canExportReports: permissions.can('exportReports'),
      userInfo: {
        name: u.name,
        role: permissions.getRoleLabel(permissions.getCurrentRole()),
        avatar: u.avatar,
        phone: u.phone
      },
      stats: {
        family: members.length,
        report: reports.length,
        risk: riskCount
      }
    });
  },

  goEditProfile: function () {
    openPage('/pages/profile/edit/index', '个人资料');
  },

  onStatTap: function (event) {
    var type = event.currentTarget.dataset.type;
    if (type === 'family') {
      openPage('/pages/family/index', '家庭档案');
      return;
    }
    if (type === 'report') {
      openPage('/pages/reports/index', '报告归档');
      return;
    }
    openPage('/pages/reminder-settings/index', '风险提醒');
  },

  onMenuTap: function (event) {
    var dataset = event.currentTarget.dataset || {};
    openPage(dataset.url, dataset.title);
  },

  /* 会员中心 */
  goMemberCenter: function () {
    openPage('/pages/member/index', '会员中心');
  },

  /* 云端同步 */
  onCloudSync: function () {
    var self = this;
    cloud.syncToCloud().then(function () {
      var time = cloud.getLastSyncTime();
      self.setData({ lastSyncText: cloud.formatSyncTime(time) });
      wx.showToast({ title: '同步成功', icon: 'success' });
    }).catch(function (err) {
      wx.showToast({ title: (err && err.message) || '同步失败', icon: 'none' });
    });
  },

  /* 企业团队 */
  goEnterprise: function () {
    wx.showModal({
      title: '企业团队SaaS版',
      content: '支持多人家庭/企业批量档案管理，请联系客服开通企业版。',
      confirmText: '了解更多',
      success: function (res) {
        if (res.confirm) {
          openPage('/pages/about-us/index', '关于康档');
        }
      }
    });
  }
});
