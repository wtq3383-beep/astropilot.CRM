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

function getAge(birthday) {
  if (!birthday) return '';
  var year = Number(String(birthday).slice(0, 4));
  if (!year) return '';
  return new Date().getFullYear() - year + '岁';
}

function countReports(reports, memberId) {
  return reports.filter(function (item) {
    return String(item.memberId || '') === String(memberId || '');
  }).length;
}

function buildCurrentMember(member, reports, adminProfile) {
  adminProfile = adminProfile || adminStore.readAdminProfile();
  if (!member || member.relation === '本人') {
    member = Object.assign({}, member || {}, {
      id: member && member.id ? member.id : adminStore.ADMIN_ID,
      name: adminProfile.name,
      displayName: adminProfile.name,
      relation: '本人',
      avatar: adminProfile.avatar,
      role: adminProfile.identity,
      identity: adminProfile.identity,
      phone: adminProfile.phone,
      birthday: adminProfile.birthday
    });
  }

  var reportCount = countReports(reports, member.id);
  var age = getAge(member.birthday);
  var parts = [];
  if (member.identity || member.role) {
    parts.push(member.identity || member.role);
  } else if (age) {
    parts.push(age);
  }
  parts.push(member.relation || '成员');
  parts.push(reportCount ? '已归档' + reportCount + '份报告' : '暂无归档报告');

  return {
    name: member.name || member.displayName || '家庭成员',
    relation: member.relation || '成员',
    avatar: member.avatar || adminStore.DEFAULT_AVATAR,
    desc: parts.join(' · ')
  };
}

function buildMemberChips(members, activeId, adminProfile) {
  return members.map(function (item) {
    var avatar = item.avatar || adminStore.DEFAULT_AVATAR;
    if (item.relation === '本人') {
      avatar = (adminProfile || adminStore.readAdminProfile()).avatar;
    }
    return {
      id: item.id,
      name: item.name || item.displayName || '成员',
      avatar: avatar,
      activeClass: String(item.id) === String(activeId) ? 'member-chip-active' : '',
      avatarClass: String(item.id) === String(activeId) ? '' : 'chip-avatar-muted'
    };
  });
}

Page({
  data: {
    members: [],
    memberChips: [],
    reports: [],
    hasReports: false,
    adminInfo: adminStore.readAdminProfile(),
    currentMember: buildCurrentMember(null, [], adminStore.readAdminProfile()),
    riskText: '中风险',
    riskMainText: '最近一次体检已归档，建议补充家庭成员报告',
    riskActionText: '建议尽快安排复查，关注相关指标变化趋势',
    healthScore: 85,
    scoreTrend: '↑2｜需关注3项',
    reviewNum: 1,
    observeNum: 2,
    memberTotal: 0
    ,
    canUseOcr: true
  },

  onLoad: function () {
    wx.setNavigationBarTitle({
      title: '康档管家'
    });
  },

  onShow: function () {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 0
      });
    }
    this.syncData();
  },

  onPullDownRefresh: function () {
    this.syncData();
    wx.stopPullDownRefresh();
  },

  syncData: function () {
    var adminInfo = adminStore.readAdminProfile();
    var members = adminStore.syncAdminToMembers(memberStore.readMembers(), adminInfo);
    members = memberStore.saveMembers(members);
    var reports = reportStore.readReports();
    var reviewPlans = reportStore.readReviewPlans();
    var activeId = memberStore.getActiveMemberId(members);
    var activeIndex = memberStore.findMemberIndex(members, activeId);
    var current = activeIndex >= 0 ? members[activeIndex] : members[0];
    var abnormalReports = reports.filter(function (item) {
      return Number(item.abnormalCount || 0) > 0 || item.riskLevel === 'high';
    });

    this.setData({
      adminInfo: adminInfo,
      members: members,
      memberChips: buildMemberChips(members, activeId, adminInfo),
      reports: reports,
      hasReports: reports.length > 0,
      currentMember: buildCurrentMember(current, reports, adminInfo),
      riskText: abnormalReports.length ? '中风险' : '低风险',
      riskMainText: abnormalReports.length ? '发现' + abnormalReports.length + '份报告存在异常指标' : '暂无异常指标，建议定期归档体检报告',
      riskActionText: reviewPlans.length ? '已生成' + reviewPlans.length + '项复查计划' : '继续保持健康档案更新',
      reviewNum: reviewPlans.length,
      observeNum: Math.max(reports.length - abnormalReports.length, 0),
      memberTotal: members.length
      ,
      canUseOcr: permissions.can('useOcr')
    });
  },

  onMemberChipTap: function (event) {
    var id = event.currentTarget.dataset.id;
    if (!id) return;
    memberStore.setActiveMemberId(id);
    this.syncData();
  },

  goFamily: function () {
    openPage('/pages/family/index', '家庭档案');
  },

  goReports: function () {
    openPage('/pages/reports/index', '报告归档');
  },

  goUpload: function () {
    if (!permissions.can('useOcr')) return;
    openPage('/pages/upload/index', '上传报告');
  },

  goReviewFollowup: function () {
    openPage('/pages/reminder-settings/index', '复查提醒');
  }
});
