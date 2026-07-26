var env = require('../../config/env');
var request = require('../../utils/request');
var memberStore = require('../../utils/members');
var adminStore = require('../../utils/admin');

var CACHE_TTL = 30 * 1000;

function getCache(key) {
  try {
    var cached = wx.getStorageSync(key);
    if (!cached || !cached.expireAt || cached.expireAt < Date.now()) return null;
    return cached.value;
  } catch (error) {
    return null;
  }
}

function setCache(key, value) {
  try {
    wx.setStorageSync(key, {
      value: value,
      expireAt: Date.now() + CACHE_TTL
    });
  } catch (error) {}
}

function readArray(key) {
  try {
    var value = wx.getStorageSync(key);
    return Array.isArray(value) ? value : [];
  } catch (error) {
    return [];
  }
}

function getActiveProfileId() {
  var app = getApp();
  if (app.globalData.activeProfileId) return app.globalData.activeProfileId;
  var members = memberStore.readMembers();
  return memberStore.getActiveMemberId(members) || (members[0] && members[0].id) || adminStore.ADMIN_ID;
}

function buildLocalDashboard(profileId) {
  var adminInfo = adminStore.readAdminProfile();
  var members = adminStore.syncAdminToMembers(memberStore.readMembers(), adminInfo);
  members = memberStore.saveMembers(members);
  var current = members.filter(function (item) {
    return String(item.id) === String(profileId);
  })[0] || members[0] || adminInfo;
  var reports = readArray('local_reports');
  var profileReports = reports.filter(function (item) {
    return String(item.memberId || item.profileId || '') === String(current.id || profileId);
  });
  var riskTotal = profileReports.filter(function (item) {
    return Number(item.abnormalCount || 0) > 0 || item.riskLevel === 'high';
  }).length;

  return {
    currentProfile: {
      id: current.id || adminStore.ADMIN_ID,
      name: current.name || current.displayName || adminInfo.name,
      avatar: current.avatar || adminInfo.avatar,
      age: current.age || 0,
      relation: current.relation || '本人'
    },
    otherProfiles: members,
    lastReportDate: profileReports[0] && profileReports[0].checkDate || '暂无报告',
    riskTotal: riskTotal,
    healthScore: profileReports.length ? 85 : 0,
    upNum: 0,
    downNum: riskTotal,
    watchNum: riskTotal,
    reviewNum: riskTotal,
    observeNum: Math.max(profileReports.length - riskTotal, 0),
    memberTotal: members.length,
    riskLevel: riskTotal ? 'medium' : 'low',
    healthSummary: profileReports.length ? '最近体检已归档' : '暂无体检报告',
    newReportNum: '+',
    aiAdvice: profileReports.length ? '建议持续关注异常指标趋势' : '请上传最新体检报告获取健康建议',
    abnormalNote: riskTotal ? '存在需关注指标' : '暂无异常指标',
    hospitalInfo: profileReports[0] || { name: '暂无机构', date: '', abnormalCount: 0, totalChecks: 0 }
  };
}

function getDashboard() {
  var profileId = getActiveProfileId();
  var cacheKey = 'dashboard_cache_' + profileId;
  var cached = getCache(cacheKey);
  if (cached) return Promise.resolve(cached);

  var localDashboard = buildLocalDashboard(profileId);
  var task = env.useMock
    ? Promise.resolve(localDashboard)
    : request({
      url: '/analysis/home-dashboard',
      data: { profileId: profileId }
    }).catch(function () {
      return localDashboard;
    });

  return task.then(function (dashboard) {
    dashboard = Object.assign(localDashboard, dashboard || {});
    setCache(cacheKey, dashboard);
    return dashboard;
  });
}

function getTrend(profileId, indicatorName) {
  var localTrend = readArray('local_reports')
    .filter(function (item) {
      return item.checkDate && (!profileId || String(item.memberId || item.profileId || '') === String(profileId));
    })
    .map(function (item) {
      return {
        date: item.checkDate,
        value: item[indicatorName] || '',
        indicatorName: indicatorName
      };
    });

  if (env.useMock) return Promise.resolve(localTrend);
  return request({
    url: '/analysis/trend',
    data: { profileId: profileId || getActiveProfileId(), indicatorName: indicatorName }
  }).catch(function () {
    return localTrend;
  });
}

module.exports = {
  getDashboard: getDashboard,
  getTrend: getTrend
};
