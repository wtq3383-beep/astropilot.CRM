/* ============================================================
   数据导出页 — 康档管家
   联动：userStorage / memberStore / membership / export
   ============================================================ */

var exportService = require('../../services/export');
var userStorage = require('../../utils/userStorage');
var memberStore = require('../../utils/members');
var membership = require('../../services/membership');
var permissions = require('../../utils/permissions');

function formatTime(isoStr) {
  var d = new Date(isoStr);
  return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' +
    String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

Page({
  data: {
    members: [],
    selectedMemberId: '',
    hasReportData: false,
    canExportPDF: false,
    canExportExcel: false,
    canBatchExport: false,
    pdfRemaining: 0,
    quotaText: '本月剩余 0 次',
    showUpgrade: false,
    history: [],
    exporting: false,
    exportingText: '正在生成文件'
  },

  onLoad: function () {
    wx.setNavigationBarTitle({ title: '数据导出' });
    if (!permissions.can('exportReports')) {
      wx.showToast({ title: '当前账号无导出权限', icon: 'none' });
      setTimeout(function () { wx.navigateBack(); }, 500);
    }
  },

  noop: function () {},

  onShow: function () {
    this.refreshAll();
  },

  /* ---- 全量刷新 ---- */
  refreshAll: function () {
    var members = exportService.getExportableMembers();
    var activeId = memberStore.getActiveMemberId(members);
    if (!activeId && members.length > 0) activeId = members[0].id;

    var selectedId = this.data.selectedMemberId || activeId;
    var hasSelected = false;
    for (var i = 0; i < members.length; i++) {
      if (String(members[i].id) === String(selectedId)) { hasSelected = true; break; }
    }
    if (!hasSelected) selectedId = activeId || (members[0] ? members[0].id : '');

    this.setData({
      members: members,
      selectedMemberId: selectedId
    });

    this.refreshForMember(selectedId);
  },

  /* ---- 切换成员后刷新 ---- */
  refreshForMember: function (memberId) {
    var reports = exportService.getReportsForMember(memberId);
    var hasReportData = reports.length > 0;
    var canPDF = exportService.canExport('pdf');
    var canExcel = exportService.canExport('excel');
    var remaining = exportService.getRemaining('pdf');

    var history = exportService.getHistory().map(function (h) {
      return Object.assign({}, h, { timeText: formatTime(h.time) });
    });

    this.setData({
      hasReportData: hasReportData,
      canExportPDF: canPDF,
      canExportExcel: canExcel,
      canBatchExport: exportService.canBatchExport(),
      pdfRemaining: remaining === Infinity ? Infinity : remaining,
      quotaText: remaining === Infinity ? '会员不限次数' : '本月剩余 ' + remaining + ' 次 PDF 导出',
      history: history
    });
  },

  /* ---- 成员变更 ---- */
  onMemberChange: function (e) {
    var memberId = e.detail.memberId;
    this.setData({ selectedMemberId: memberId });
    this.refreshForMember(memberId);
  },

  /* ---- 导出 PDF ---- */
  onExportPDF: function () {
    if (!this.data.canExportPDF) {
      this.setData({ showUpgrade: true });
      return;
    }
    this.doExport('pdf');
  },

  /* ---- 导出 Excel ---- */
  onExportExcel: function () {
    if (!this.data.canExportExcel) {
      this.setData({ showUpgrade: true });
      return;
    }
    this.doExport('excel');
  },

  /* ---- 执行导出 ---- */
  doExport: function (type) {
    if (this.data.exporting || !this.data.hasReportData) return;
    var self = this;
    this.setData({
      exporting: true,
      exportingText: type === 'pdf' ? '正在生成 PDF' : '正在生成 Excel'
    });
    wx.showLoading({ title: '生成中...', mask: true });

    exportService.performExport(type, this.data.selectedMemberId).then(function (result) {
      wx.hideLoading();
      self.setData({ exporting: false });
      self.refreshForMember(self.data.selectedMemberId);

      wx.showModal({
        title: '导出成功',
        content: result.fileName + '\n\n文件已生成，选择操作：',
        confirmText: '保存到本地',
        cancelText: '预览内容',
        success: function (res) {
          if (res.confirm) {
            wx.showToast({ title: '已加入下载队列', icon: 'success' });
          } else {
            /* 预览：展示内容摘要 */
            var content = result.content;
            var preview = '';
            if (type === 'pdf') {
              preview = '成员：' + content.member.name + '\n' +
                '报告数：' + content.reports.length + ' 份\n' +
                '异常项总计：' + content.reports.reduce(function (s, r) { return s + (r.abnormalCount || 0); }, 0) + ' 项\n' +
                '生成时间：' + formatTime(content.generatedAt);
            } else {
              preview = '成员：' + content.memberName + '\n' +
                '指标行数：' + content.rows.length + ' 行\n' +
                '包含检测：' + (content.rows[0] ? content.rows[0].name : '--') + ' 等\n' +
                '生成时间：' + formatTime(content.generatedAt);
            }
            wx.showModal({
              title: '文件预览',
              content: preview,
              showCancel: false
            });
          }
        }
      });
    }).catch(function (err) {
      wx.hideLoading();
      self.setData({ exporting: false });
      wx.showToast({ title: (err && err.message) || '导出失败', icon: 'none' });
    });
  },

  /* ---- 批量导出（管理员专属） ---- */
  onBatchExport: function () {
    if (this.data.exporting) return;
    var self = this;
    var members = this.data.members;
    wx.showModal({
      title: '全家批量导出',
      content: '将为全部 ' + members.length + ' 位成员生成年度健康摘要 PDF，确认导出？',
      confirmText: '确认导出',
      success: function (res) {
        if (!res.confirm) return;
        self.setData({ exporting: true, exportingText: '正在批量生成 PDF' });
        wx.showLoading({ title: '批量生成中...', mask: true });
        var count = 0;
        function next(i) {
          if (i >= members.length) {
            wx.hideLoading();
            self.setData({ exporting: false });
            wx.showToast({ title: '已生成 ' + count + ' 份报告', icon: 'success' });
            self.refreshAll();
            return;
          }
          exportService.performExport('pdf', members[i].id).then(function () {
            count++;
            next(i + 1);
          }).catch(function () {
            next(i + 1);
          });
        }
        next(0);
      }
    });
  },

  /* ---- 升级弹窗 ---- */
  onShowUpgrade: function () {
    this.setData({ showUpgrade: true });
  },

  onCloseUpgrade: function () {
    this.setData({ showUpgrade: false });
    this.refreshAll();
  }
});
