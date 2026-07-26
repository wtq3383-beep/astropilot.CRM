const env = require('../config/env');
const request = require('../utils/request');
const memberStore = require('../utils/members');
const adminStore = require('../utils/admin');

const CACHE_TTL = 30 * 1000;

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function getCache(key) {
  try {
    const cached = wx.getStorageSync(key);
    if (!cached || !cached.expireAt || cached.expireAt < Date.now()) return null;
    return cached.value;
  } catch (error) {
    return null;
  }
}

function setCache(key, value) {
  try {
    wx.setStorageSync(key, {
      value,
      expireAt: Date.now() + CACHE_TTL
    });
  } catch (error) {}
}

function removeCache(key) {
  try {
    wx.removeStorageSync(key);
  } catch (error) {}
}

function readStorageArray(key) {
  try {
    const value = wx.getStorageSync(key);
    if (Array.isArray(value)) return value;
    if (value && Array.isArray(value.value)) return value.value;
    return [];
  } catch (error) {
    return [];
  }
}

function getAge(birthday) {
  if (!birthday) return 0;
  const year = Number(String(birthday).slice(0, 4));
  if (!year) return 0;
  return Math.max(new Date().getFullYear() - year, 0);
}

function readSyncedMembers() {
  const adminInfo = adminStore.readAdminProfile();
  const members = adminStore.syncAdminToMembers(memberStore.readMembers(), adminInfo);
  return memberStore.saveMembers(members);
}

function getProfileScopedCacheKey(prefix) {
  return `${prefix}_${getActiveProfileId()}`;
}

function invalidateProfileCaches() {
  removeCache('profiles_cache');
  removeCache(getProfileScopedCacheKey('dashboard_cache'));
  removeCache(getProfileScopedCacheKey('reports_cache'));
}

function normalizeProfile(profile) {
  if (!profile) return null;
  const name = profile.name || profile.displayName || '';
  return {
    ...profile,
    id: String(profile.id),
    name,
    displayName: profile.displayName || name,
    avatar: profile.avatar || adminStore.DEFAULT_AVATAR,
    relation: profile.relation || '成员',
    gender: profile.gender || '',
    birthday: profile.birthday || '',
    age: profile.age || getAge(profile.birthday),
    latestCheckDate: profile.latestCheckDate || '暂无报告',
    reportCount: Number(profile.reportCount || 0)
  };
}

function normalizeReport(report) {
  if (!report) return null;
  const checkDate = report.checkDate || report.date || '';
  const year = report.year || report.reportYear || (checkDate ? String(checkDate).slice(0, 4) : '');
  const profileId = report.profileId || report.memberId || '';
  return {
    ...report,
    id: String(report.id || `report_${Date.now()}`),
    profileId: String(profileId),
    memberId: String(report.memberId || profileId),
    year,
    reportYear: year,
    checkDate,
    hospital: report.hospital || report.hospitalName || '',
    hospitalName: report.hospitalName || report.hospital || '',
    abnormalCount: Number(report.abnormalCount || 0),
    riskLevel: report.riskLevel || 'low'
  };
}

function readLocalReports() {
  return safeArray(readStorageArray('local_reports').map(normalizeReport).filter(Boolean));
}

function countReportsByMember(reports, memberId) {
  return reports.filter((item) => String(item.memberId || item.profileId || '') === String(memberId || '')).length;
}

function getLatestReportDate(reports, memberId) {
  const dates = reports
    .filter((item) => String(item.memberId || item.profileId || '') === String(memberId || ''))
    .map((item) => item.checkDate || '')
    .filter(Boolean)
    .sort()
    .reverse();
  return dates[0] || '暂无报告';
}

function readLocalProfiles() {
  const reports = readLocalReports();
  return readSyncedMembers().map((member) => normalizeProfile({
    ...member,
    latestCheckDate: getLatestReportDate(reports, member.id),
    reportCount: countReportsByMember(reports, member.id)
  }));
}

function getActiveProfileId() {
  const app = getApp();
  if (app.globalData.activeProfileId) return app.globalData.activeProfileId;
  const members = readSyncedMembers();
  return memberStore.getActiveMemberId(members) || (members[0] && members[0].id) || adminStore.ADMIN_ID;
}

function setActiveProfileId(profileId) {
  const app = getApp();
  app.setActiveProfile(profileId);
  memberStore.setActiveMemberId(profileId);
}

function requestOrLocal(remoteTask, localValue) {
  if (env.useMock) return Promise.resolve(localValue);
  return remoteTask().catch(() => localValue);
}

function getProfiles() {
  const cacheKey = 'profiles_cache';
  const cached = getCache(cacheKey);
  if (cached) return Promise.resolve(cached);
  const localProfiles = readLocalProfiles();

  return requestOrLocal(function () {
    return request({ url: '/profiles' }).then((profiles) => safeArray(profiles).map(normalizeProfile).filter(Boolean));
  }, localProfiles).then((profiles) => {
    setCache(cacheKey, profiles);
    return profiles;
  });
}

function getDashboard() {
  const cacheKey = getProfileScopedCacheKey('dashboard_cache');
  const cached = getCache(cacheKey);
  if (cached) return Promise.resolve(cached);

  const profiles = readLocalProfiles();
  const reports = readLocalReports();
  const activeId = getActiveProfileId();
  const profile = profiles.find((item) => String(item.id) === String(activeId)) || profiles[0] || normalizeProfile(adminStore.readAdminProfile());
  const profileReports = reports.filter((item) => String(item.memberId || item.profileId || '') === String(profile.id));
  const latestReport = profileReports[0] || null;
  const riskTotal = profileReports.filter((item) => item.riskLevel === 'high' || Number(item.abnormalCount || 0) > 0).length;
  const localDashboard = {
    profile,
    latestReport,
    reportCount: profileReports.length,
    riskTotal,
    healthScore: profileReports.length ? 85 : 0,
    memberTotal: profiles.length
  };

  return requestOrLocal(function () {
    return request({
      url: '/analysis/dashboard',
      data: { profileId: activeId }
    }).then((dashboard) => ({
      ...dashboard,
      profile: normalizeProfile(dashboard.profile),
      latestReport: normalizeReport(dashboard.latestReport)
    }));
  }, localDashboard).then((dashboard) => {
    setCache(cacheKey, dashboard);
    return dashboard;
  });
}

function getReports() {
  const cacheKey = getProfileScopedCacheKey('reports_cache');
  const cached = getCache(cacheKey);
  if (cached) return Promise.resolve(cached);
  const activeId = getActiveProfileId();
  const localReports = readLocalReports().filter((item) => String(item.memberId || item.profileId || '') === String(activeId));

  return requestOrLocal(function () {
    return request({
      url: '/reports',
      data: { profileId: activeId }
    }).then((reports) => safeArray(reports).map(normalizeReport).filter(Boolean));
  }, localReports).then((reports) => {
    setCache(cacheKey, reports);
    return reports;
  });
}

function getReportDetail(reportId) {
  const localReport = readLocalReports().find((item) => String(item.id) === String(reportId)) || null;
  return requestOrLocal(function () {
    return request({ url: `/reports/${reportId}` }).then(normalizeReport);
  }, localReport);
}

function getTrend(indicatorName) {
  const localTrend = readLocalReports()
    .filter((item) => item.checkDate)
    .map((item) => ({
      date: item.checkDate,
      value: item[indicatorName] || '',
      indicatorName
    }));

  return requestOrLocal(function () {
    return request({
      url: '/analysis/trend',
      data: {
        profileId: getActiveProfileId(),
        indicatorName
      }
    });
  }, localTrend);
}

function getAvailableYears() {
  return getReports().then((reports) => {
    return Array.from(new Set(safeArray(reports).map((item) => item.year).filter(Boolean))).sort((a, b) => Number(b) - Number(a));
  });
}

function getYearlyAnalysis(year) {
  const localReport = readLocalReports().find((item) => String(item.year) === String(year)) || null;
  const localResult = {
    report: localReport,
    stats: {
      abnormal: localReport ? Number(localReport.abnormalCount || 0) : 0,
      better: 0,
      worse: 0,
      stable: 0
    },
    better: [],
    worse: [],
    stable: [],
    persistent: [],
    suggestions: []
  };

  return requestOrLocal(function () {
    return request({
      url: '/analysis/yearly',
      data: {
        profileId: getActiveProfileId(),
        year
      }
    }).then((result) => ({
      ...result,
      report: normalizeReport(result.report)
    }));
  }, localResult);
}

function createProfile(payload) {
  const members = readSyncedMembers();
  const member = memberStore.normalizeMember({
    ...payload,
    id: payload.id || `member_${Date.now()}`,
    name: payload.name || payload.displayName || ''
  }, members.length);
  members.push(member);
  memberStore.saveMembers(members);
  invalidateProfileCaches();
  return Promise.resolve(normalizeProfile(member));
}

function updateProfile(profileId, payload) {
  const members = readSyncedMembers();
  const index = memberStore.findMemberIndex(members, profileId);
  if (index < 0) return Promise.reject({ message: '成员不存在' });

  members[index] = memberStore.normalizeMember({
    ...members[index],
    ...payload,
    id: members[index].id,
    name: payload.name || payload.displayName || members[index].name
  }, index);

  memberStore.saveMembers(members);
  invalidateProfileCaches();
  return Promise.resolve(normalizeProfile(members[index]));
}

function deleteProfile(profileId) {
  const members = readSyncedMembers();
  const index = memberStore.findMemberIndex(members, profileId);
  if (index < 0) return Promise.reject({ message: '成员不存在' });
  if (members[index].relation === '本人') return Promise.reject({ message: '本人档案不能删除' });

  members.splice(index, 1);
  memberStore.saveMembers(members);
  invalidateProfileCaches();
  return Promise.resolve({ success: true });
}

function createOcrTask(payload) {
  return Promise.resolve({
    taskId: `ocr_${Date.now()}`,
    status: 'success',
    payload
  });
}

function getOcrTask() {
  return Promise.resolve({
    baseInfo: {
      profileName: '',
      checkDate: '',
      hospital: ''
    },
    indicators: []
  });
}

function confirmOcrTask(taskId, payload) {
  return Promise.resolve({
    success: true,
    taskId,
    payload
  });
}

module.exports = {
  getActiveProfileId,
  setActiveProfileId,
  getProfiles,
  getDashboard,
  getReports,
  getReportDetail,
  getTrend,
  getAvailableYears,
  getYearlyAnalysis,
  createProfile,
  updateProfile,
  deleteProfile,
  createOcrTask,
  getOcrTask,
  confirmOcrTask
};
