const env = require('../config/env');
const request = require('../utils/request');
const mockData = require('../utils/mock-data');
const CACHE_TTL = 30 * 1000;

function getCache(key) {
  try {
    const cached = wx.getStorageSync(key);
    if (!cached || !cached.expireAt || cached.expireAt < Date.now()) {
      return null;
    }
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
  } catch (error) {
    // ignore cache failures
  }
}

function removeCache(key) {
  try {
    wx.removeStorageSync(key);
  } catch (error) {
    // ignore cache failures
  }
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
  return {
    ...profile,
    id: String(profile.id),
    name: profile.name || profile.displayName || '',
    displayName: profile.displayName || profile.name || '',
    age: profile.age || 0,
    latestCheckDate: profile.latestCheckDate || '暂无报告',
    reportCount: profile.reportCount || 0
  };
}

function normalizeReport(report) {
  if (!report) return null;
  return {
    ...report,
    id: String(report.id),
    profileId: String(report.profileId),
    year: report.year || report.reportYear,
    reportYear: report.reportYear || report.year,
    hospital: report.hospital || report.hospitalName,
    hospitalName: report.hospitalName || report.hospital
  };
}

function getActiveProfileId() {
  const app = getApp();
  return app.globalData.activeProfileId || 'p_self';
}

function setActiveProfileId(profileId) {
  const app = getApp();
  app.setActiveProfile(profileId);
}

function getProfiles() {
  const cacheKey = 'profiles_cache';
  const cached = getCache(cacheKey);
  if (cached) return Promise.resolve(cached);

  const task = env.useMock
    ? Promise.resolve(mockData.getProfilesWithMeta().map(normalizeProfile))
    : request({
    url: '/profiles'
    }).then((profiles) => profiles.map(normalizeProfile));

  return task.then((profiles) => {
    setCache(cacheKey, profiles);
    return profiles;
  });
}

function getDashboard() {
  const cacheKey = getProfileScopedCacheKey('dashboard_cache');
  const cached = getCache(cacheKey);
  if (cached) return Promise.resolve(cached);

  const task = env.useMock
    ? Promise.resolve(mockData.getDashboard(getActiveProfileId()))
    : request({
    url: '/analysis/dashboard',
    data: {
      profileId: getActiveProfileId()
    }
  }).then((dashboard) => ({
    ...dashboard,
    profile: normalizeProfile(dashboard.profile),
    latestReport: normalizeReport(dashboard.latestReport)
  }));

  return task.then((dashboard) => {
    setCache(cacheKey, dashboard);
    return dashboard;
  });
}

function getReports() {
  const cacheKey = getProfileScopedCacheKey('reports_cache');
  const cached = getCache(cacheKey);
  if (cached) return Promise.resolve(cached);

  const task = env.useMock
    ? Promise.resolve(mockData.getReportsByProfileId(getActiveProfileId()).map(normalizeReport))
    : request({
    url: '/reports',
    data: {
      profileId: getActiveProfileId()
    }
    }).then((reports) => reports.map(normalizeReport));

  return task.then((reports) => {
    setCache(cacheKey, reports);
    return reports;
  });
}

function getReportDetail(reportId) {
  if (env.useMock) return Promise.resolve(normalizeReport(mockData.getReportById(reportId)));
  return request({
    url: `/reports/${reportId}`
  }).then(normalizeReport);
}

function getTrend(indicatorName) {
  if (env.useMock) return Promise.resolve(mockData.getTrendByIndicator(getActiveProfileId(), indicatorName));
  return request({
    url: '/analysis/trend',
    data: {
      profileId: getActiveProfileId(),
      indicatorName
    }
  });
}

function getMockOcrPreview() {
  return Promise.resolve({
    baseInfo: {
      profileName: '我自己',
      checkDate: '2026-04-07',
      hospital: '上海嘉衡体检中心'
    },
    indicators: [
      { id: 'ocr_1', name: '空腹血糖', value: '6.1', unit: 'mmol/L', range: '3.9-6.1', confidence: '92%' },
      { id: 'ocr_2', name: '总胆固醇', value: '5.0', unit: 'mmol/L', range: '0-5.2', confidence: '95%' },
      { id: 'ocr_3', name: '尿酸', value: '445', unit: 'umol/L', range: '208-428', confidence: '88%' }
    ]
  });
}

function getAvailableYears() {
  if (env.useMock) return Promise.resolve(mockData.getAvailableYears(getActiveProfileId()));
  return getReports().then((reports) => {
    const years = Array.from(new Set(reports.map((item) => item.year))).sort((a, b) => b - a);
    return years;
  });
}

function getYearlyAnalysis(year) {
  if (env.useMock) return Promise.resolve(mockData.getYearlyAnalysis(getActiveProfileId(), year));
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
}

function createProfile(payload) {
  const task = env.useMock
    ? Promise.resolve(normalizeProfile(mockData.createProfile(payload)))
    : request({
    url: '/profiles',
    method: 'POST',
    data: payload
    }).then(normalizeProfile);

  return task.then((profile) => {
    invalidateProfileCaches();
    return profile;
  });
}

function updateProfile(profileId, payload) {
  const task = env.useMock
    ? Promise.resolve(normalizeProfile(mockData.updateProfile(profileId, payload)))
    : request({
    url: `/profiles/${profileId}`,
    method: 'PUT',
    data: payload
    }).then(normalizeProfile);

  return task.then((profile) => {
    invalidateProfileCaches();
    return profile;
  });
}

function deleteProfile(profileId) {
  if (env.useMock) {
    const result = mockData.deleteProfile(profileId);
    if (!result.success) return Promise.reject(result);
    invalidateProfileCaches();
    return Promise.resolve(result);
  }

  return request({
    url: `/profiles/${profileId}`,
    method: 'DELETE'
  }).then((result) => {
    invalidateProfileCaches();
    return result;
  });
}

function createOcrTask(payload) {
  if (env.useMock) {
    return Promise.resolve({
      taskId: 'mock_task_001',
      status: 'success'
    });
  }
  return request({
    url: '/ocr/tasks',
    method: 'POST',
    data: payload
  });
}

function getOcrTask(taskId) {
  if (env.useMock) return getMockOcrPreview();
  return request({
    url: `/ocr/tasks/${taskId}`
  });
}

function confirmOcrTask(taskId, payload) {
  if (env.useMock) {
    return Promise.resolve({
      success: true,
      taskId,
      payload
    });
  }
  return request({
    url: `/ocr/tasks/${taskId}/confirm`,
    method: 'POST',
    data: payload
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
