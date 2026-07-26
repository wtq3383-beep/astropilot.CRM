/* ============================================================
   导出服务 — 权限判断 · 次数统计 · 文件生成
   康档管家 · 会员变现
   ============================================================ */

var membership = require('./membership');
var userStorage = require('../utils/userStorage');
var memberStore = require('../utils/members');
var reportStore = require('../utils/reports');
var permissions = require('../utils/permissions');

var QUOTA_KEY = 'export_quota';
var HISTORY_KEY = 'export_history';

/* ---- 权限判断 ---- */

function canExportPDF() {
  if (!permissions.can('exportReports')) return false;
  if (membership.isVip()) return true;
  return membership.can('pdfExport');
}

function canExportExcel() {
  return permissions.can('exportReports') && membership.isVip();
}

function canBatchExport() {
  return permissions.can('batchExport') && membership.isVip();
}

/* ---- 次数配额 ---- */

function getMonthlyQuota() {
  if (membership.isVip()) return { pdf: Infinity, excel: Infinity };
  return { pdf: 2, excel: 0 };
}

function getUsage() {
  try {
    var data = wx.getStorageSync(QUOTA_KEY) || {};
    var month = new Date().toISOString().slice(0, 7);
    if (data.month !== month) return { pdf: 0, excel: 0 };
    return { pdf: data.pdf || 0, excel: data.excel || 0 };
  } catch (e) { return { pdf: 0, excel: 0 }; }
}

function incrementUsage(type) {
  try {
    var month = new Date().toISOString().slice(0, 7);
    var data = wx.getStorageSync(QUOTA_KEY) || {};
    if (data.month !== month) data = { month: month, pdf: 0, excel: 0 };
    data[type] = (data[type] || 0) + 1;
    wx.setStorageSync(QUOTA_KEY, data);
  } catch (e) {}
}

function getRemaining(type) {
  var quota = getMonthlyQuota();
  var usage = getUsage();
  if (quota[type] === Infinity) return Infinity;
  return Math.max(0, quota[type] - (usage[type] || 0));
}

function canExport(type) {
  if (!permissions.can('exportReports')) return false;
  if (!membership.isVip() && type === 'excel') return false;
  var remaining = getRemaining(type);
  return remaining > 0 || remaining === Infinity;
}

/* ---- 导出记录 ---- */

function getHistory() {
  try { return wx.getStorageSync(HISTORY_KEY) || []; } catch (e) { return []; }
}

function addHistory(record) {
  var list = getHistory();
  list.unshift({
    id: 'exp_' + Date.now(),
    memberName: record.memberName || '',
    memberId: record.memberId || '',
    type: record.type || 'pdf',
    title: record.title || '',
    time: new Date().toISOString(),
    size: record.size || '--'
  });
  try { wx.setStorageSync(HISTORY_KEY, list.slice(0, 20)); } catch (e) {}
}

/* ---- 成员列表获取 ---- */

function getExportableMembers() {
  var u = userStorage.getUser();
  var members = memberStore.readMembers();
  /* 确保本人成员存在且数据最新 */
  var adminStore = require('../utils/admin');
  members = adminStore.syncAdminToMembers(members, {
    id: 'admin_self', name: u.name, avatar: u.avatar,
    gender: u.gender, birthday: u.birthday, phone: u.phone,
    identity: '家庭健康管理员', role: '家庭健康管理员', relation: '本人'
  });
  members = memberStore.saveMembers(members);
  return members;
}

function getReportsForMember(memberId) {
  return reportStore.readReports().filter(function (r) {
    return String(r.memberId || '') === String(memberId || '');
  });
}

/* ---- 生成导出内容 ---- */

function buildPDFContent(member, reports) {
  var u = userStorage.getUser();
  var isSelf = member.relation === '本人' || member.id === 'admin_self';
  var info = isSelf ? u : member;

  return {
    title: '年度健康摘要',
    member: {
      name: info.name || member.displayName || member.name,
      relation: member.relation || '成员',
      gender: info.gender || member.gender || '',
      birthday: info.birthday || member.birthday || '',
      riskTags: Array.isArray(info.riskTags) ? info.riskTags : [],
      allergies: Array.isArray(info.allergies) ? info.allergies : [],
      smoking: info.smoking || 'never',
      drinking: info.drinking || 'never'
    },
    reports: reports.map(function (r) {
      return {
        hospital: r.hospital || '',
        checkDate: r.checkDate || '',
        abnormalCount: r.abnormalCount || 0,
        totalChecks: (r.indicators || []).length,
        summary: r.summary || ''
      };
    }),
    generatedAt: new Date().toISOString()
  };
}

function buildExcelContent(member, reports) {
  var rows = [];
  reports.forEach(function (report) {
    (report.indicators || []).forEach(function (ind) {
      rows.push({
        hospital: report.hospital || '',
        checkDate: report.checkDate || '',
        name: ind.name || '',
        value: ind.value || '',
        unit: ind.unit || '',
        range: ind.range || '',
        status: ind.status || '',
        statusText: ind.statusText || ''
      });
    });
  });
  return {
    title: '指标明细',
    memberName: member.displayName || member.name || '',
    rows: rows,
    generatedAt: new Date().toISOString()
  };
}

function performExport(type, memberId) {
  if (!permissions.can('exportReports')) return Promise.reject(new Error('当前账号无报告导出权限'));
  var members = getExportableMembers();
  var member = null;
  for (var i = 0; i < members.length; i++) {
    if (String(members[i].id) === String(memberId)) { member = members[i]; break; }
  }
  if (!member) return Promise.reject(new Error('成员不存在'));

  var reports = getReportsForMember(memberId);
  if (!reports.length) return Promise.reject(new Error('暂无体检数据'));

  var content = type === 'pdf'
    ? buildPDFContent(member, reports)
    : buildExcelContent(member, reports);

  incrementUsage(type);
  addHistory({
    memberName: member.displayName || member.name,
    memberId: memberId,
    type: type,
    title: type === 'pdf' ? '年度健康摘要 PDF' : '指标明细 Excel'
  });

  return Promise.resolve({
    type: type,
    fileName: (type === 'pdf' ? '健康摘要_' : '指标明细_') + (member.displayName || member.name) + '_' + new Date().toISOString().slice(0, 10) + (type === 'pdf' ? '.pdf' : '.xlsx'),
    content: content,
    memberName: member.displayName || member.name
  });
}

module.exports = {
  canExportPDF: canExportPDF,
  canExportExcel: canExportExcel,
  canBatchExport: canBatchExport,
  getMonthlyQuota: getMonthlyQuota,
  getUsage: getUsage,
  getRemaining: getRemaining,
  canExport: canExport,
  getHistory: getHistory,
  getExportableMembers: getExportableMembers,
  getReportsForMember: getReportsForMember,
  performExport: performExport,
  buildPDFContent: buildPDFContent,
  buildExcelContent: buildExcelContent
};
