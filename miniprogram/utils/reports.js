var REPORTS_KEY = 'local_reports';
var REVIEW_PLANS_KEY = 'review_plans';
var storage = require('./storage');

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function readArray(key) {
  var value = storage.get(key, []);
  if (Array.isArray(value)) return value;
  if (value && Array.isArray(value.value)) return value.value;
  return [];
}

function writeArray(key, value) {
  if (!storage.set(key, safeArray(value))) {
    wx.showToast({
      title: '保存失败',
      icon: 'none'
    });
  }
}

function normalizeIndicator(item, index) {
  item = item || {};
  return {
    id: item.id || ('indicator_' + Date.now() + '_' + index),
    name: item.name || '体检指标',
    value: String(item.value || ''),
    unit: item.unit || '',
    range: item.range || '',
    status: item.status || 'unknown',
    statusText: item.statusText || '待确认',
    abnormal: !!item.abnormal,
    rawText: item.rawText || ''
  };
}

function normalizeReport(item, index) {
  item = item || {};
  var indicators = safeArray(item.indicators).map(normalizeIndicator);
  var abnormalCount = indicators.filter(function (indicator) {
    return indicator.abnormal;
  }).length;
  var riskLevel = item.riskLevel || (abnormalCount > 0 ? 'medium' : 'low');
  return Object.assign({}, item, {
    id: item.id || ('report_' + Date.now() + '_' + index),
    memberId: item.memberId || '',
    memberName: item.memberName || '家庭成员',
    hospital: item.hospital || item.hospitalName || '体检报告',
    hospitalName: item.hospitalName || item.hospital || '体检报告',
    checkDate: item.checkDate || '',
    year: item.year || String(item.checkDate || '').slice(0, 4),
    imagePath: item.imagePath || '',
    ocrText: item.ocrText || '',
    indicators: indicators,
    abnormalCount: abnormalCount,
    riskLevel: riskLevel,
    riskText: riskLevel === 'high' ? '高风险' : abnormalCount > 0 ? '中风险' : '低风险',
    createdAt: item.createdAt || Date.now()
  });
}

function readReports() {
  return readArray(REPORTS_KEY).map(normalizeReport);
}

function saveReports(reports) {
  var normalized = safeArray(reports).map(normalizeReport);
  writeArray(REPORTS_KEY, normalized);
  return normalized;
}

function addReport(report) {
  var reports = readReports();
  var normalized = normalizeReport(report, reports.length);
  reports.unshift(normalized);
  saveReports(reports);
  syncReviewPlans(reports);
  return normalized;
}

function findReport(id) {
  var reports = readReports();
  for (var i = 0; i < reports.length; i++) {
    if (String(reports[i].id) === String(id)) return reports[i];
  }
  return null;
}

function buildReviewPlansFromReport(report) {
  report = normalizeReport(report);
  return report.indicators.filter(function (indicator) {
    return indicator.abnormal;
  }).map(function (indicator, index) {
    return {
      id: 'review_' + report.id + '_' + index,
      reportId: report.id,
      memberId: report.memberId,
      memberName: report.memberName,
      indicatorName: indicator.name,
      statusText: indicator.statusText,
      dueText: '建议30天内复查',
      createdAt: Date.now()
    };
  });
}

function syncReviewPlans(reports) {
  var plans = [];
  safeArray(reports).forEach(function (report) {
    plans = plans.concat(buildReviewPlansFromReport(report));
  });
  writeArray(REVIEW_PLANS_KEY, plans);
  return plans;
}

function readReviewPlans() {
  return readArray(REVIEW_PLANS_KEY);
}

module.exports = {
  REPORTS_KEY: REPORTS_KEY,
  REVIEW_PLANS_KEY: REVIEW_PLANS_KEY,
  readReports: readReports,
  saveReports: saveReports,
  addReport: addReport,
  findReport: findReport,
  syncReviewPlans: syncReviewPlans,
  readReviewPlans: readReviewPlans,
  normalizeReport: normalizeReport,
  normalizeIndicator: normalizeIndicator
};
