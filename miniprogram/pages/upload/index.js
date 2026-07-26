var memberStore = require('../../utils/members');
var adminStore = require('../../utils/admin');
var reportStore = require('../../utils/reports');
var paddleOcr = require('../../utils/paddle-ocr/index');
var permissions = require('../../utils/permissions');
var membership = require('../../services/membership');

function getToday() {
  var date = new Date();
  var month = String(date.getMonth() + 1).padStart(2, '0');
  var day = String(date.getDate()).padStart(2, '0');
  return date.getFullYear() + '-' + month + '-' + day;
}

function getMemberName(member) {
  return member && (member.name || member.displayName) || '家庭成员';
}

function findSelfMember(members) {
  var index = adminStore.findAdminMemberIndex(members);
  return index >= 0 ? members[index] : members[0] || null;
}

function buildIndicatorRows(indicators) {
  indicators = Array.isArray(indicators) ? indicators : [];
  return indicators.map(function (item) {
    return Object.assign({}, item, {
      statusClass: item.abnormal ? 'indicator-status-risk' : 'indicator-status-normal',
      valueText: String(item.value || '') + (item.unit || ''),
      rangeText: item.range ? '参考 ' + item.range : '参考区间待确认'
    });
  });
}

function getViewState(data) {
  var indicatorRows = buildIndicatorRows(data.indicators);
  var loading = !!(data.recognizing || data.loadingModel);
  return {
    displayFileName: data.fileName || '拍照或从相册选择体检单',
    ocrActionText: data.recognizing ? '识别中' : '选择',
    ocrStatusClass: data.ocrReady ? 'status-dot-ready' : 'status-dot-warn',
    showLoading: loading,
    loadingTitle: data.recognizing ? '正在本地解析体检单' : '正在加载OCR模型',
    indicatorRows: indicatorRows,
    hasIndicators: indicatorRows.length > 0,
    indicatorCount: indicatorRows.length,
    showManual: !!data.fallbackMode || indicatorRows.length === 0,
    submitText: data.saving ? '保存中' : '确认归档'
  };
}

Page({
  data: {
    members: [],
    form: {
      memberId: '',
      memberName: '家庭健康管理员（本人）',
      checkDate: getToday(),
      hospital: ''
    },
    imagePath: '',
    fileName: '',
    ocrReady: false,
    loadingModel: false,
    recognizing: false,
    fallbackMode: false,
    ocrMessage: '请选择体检单图片开始识别',
    ocrText: '',
    indicators: [],
    indicatorRows: [],
    manualForm: {
      name: '',
      value: '',
      unit: '',
      range: ''
    },
    saving: false,
    displayFileName: '拍照或从相册选择体检单',
    ocrActionText: '选择',
    ocrStatusClass: 'status-dot-warn',
    showLoading: false,
    loadingTitle: '正在加载OCR模型',
    hasIndicators: false,
    indicatorCount: 0,
    showManual: true,
    submitText: '确认归档'
    ,
    canUseOcr: true
  },

  onLoad: function () {
    wx.setNavigationBarTitle({
      title: '上传报告'
    });
    var allowed = permissions.can('useOcr');
    this.setData({ canUseOcr: allowed });
    if (allowed) {
      this.loadMembers();
      this.prepareOcrModel();
    }
  },

  onShow: function () {
    if (this.data.canUseOcr) this.loadMembers();
  },

  loadProfiles: function () {
    this.loadMembers();
  },

  loadMembers: function () {
    var adminInfo = adminStore.readAdminProfile();
    var members = adminStore.syncAdminToMembers(memberStore.readMembers(), adminInfo);
    members = memberStore.saveMembers(members);
    var selectedId = this.data.form.memberId;
    var selectedIndex = memberStore.findMemberIndex(members, selectedId);
    var selected = selectedIndex >= 0 ? members[selectedIndex] : findSelfMember(members);

    this.setData({
      members: members,
      'form.memberId': selected && selected.id || '',
      'form.memberName': selected ? getMemberName(selected) + (selected.relation === '本人' ? '（本人）' : '') : adminInfo.name + '（本人）'
    });
  },

  prepareOcrModel: function () {
    var self = this;
    this.setData({
      loadingModel: true,
      ocrMessage: '正在加载本地OCR模型',
      showLoading: true,
      loadingTitle: '正在加载OCR模型',
      ocrStatusClass: 'status-dot-warn'
    });
    paddleOcr.init().then(function (state) {
      var next = {
        loadingModel: false,
        ocrReady: !!state.ready,
        fallbackMode: !!state.fallback,
        ocrMessage: state.ready ? '本地OCR模型已就绪' : state.message
      };
      self.setData({
        loadingModel: next.loadingModel,
        ocrReady: next.ocrReady,
        fallbackMode: next.fallbackMode,
        ocrMessage: next.ocrMessage,
        showLoading: false,
        ocrStatusClass: next.ocrReady ? 'status-dot-ready' : 'status-dot-warn',
        showManual: next.fallbackMode || !self.data.indicators.length
      });
    });
  },

  onInput: function (event) {
    var field = event.currentTarget.dataset.field;
    if (!field) return;
    var data = {};
    data['form.' + field] = event.detail.value;
    this.setData(data);
  },

  onManualInput: function (event) {
    var field = event.currentTarget.dataset.field;
    if (!field) return;
    var data = {};
    data['manualForm.' + field] = event.detail.value;
    this.setData(data);
  },

  onDateChange: function (event) {
    this.setData({
      'form.checkDate': event.detail.value
    });
  },

  onChooseMember: function () {
    var members = this.data.members;
    if (!members.length) {
      wx.showModal({
        title: '请先添加成员',
        content: '添加本人或家庭成员后再归档体检报告。',
        confirmText: '去添加',
        success: function (res) {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/family/add/index'
            });
          }
        }
      });
      return;
    }

    var names = members.map(function (item) {
      return getMemberName(item) + (item.relation === '本人' ? '（本人）' : '');
    });
    var self = this;
    wx.showActionSheet({
      itemList: names,
      success: function (res) {
        var item = members[res.tapIndex] || {};
        memberStore.setActiveMemberId(item.id);
        self.setData({
          'form.memberId': item.id || '',
          'form.memberName': names[res.tapIndex] || getMemberName(item)
        });
      }
    });
  },

  onChooseImage: function () {
    var self = this;
    self.setData({
      recognizing: true,
      fallbackMode: false,
      ocrMessage: '正在选择并识别图片，失败时将自动重试',
      ocrActionText: '识别中',
      showLoading: true,
      loadingTitle: '正在本地解析体检单'
    });
    paddleOcr.chooseAndRecognize({ retries: 1 }).then(function (result) {
      if (!result) return;
      var indicators = result.indicators || [];
      var imagePath = result.compressedPath || result.imagePath || '';
      self.setData({
        imagePath: imagePath,
        fileName: imagePath ? (imagePath.split('/').pop() || '体检单图片') : '',
        displayFileName: imagePath ? (imagePath.split('/').pop() || '体检单图片') : '请选择体检单图片',
        recognizing: false,
        fallbackMode: !!result.fallback,
        ocrText: result.text || '',
        indicators: indicators,
        ocrMessage: result.message || '识别完成',
        ocrActionText: '选择',
        showLoading: false,
        indicatorRows: buildIndicatorRows(indicators),
        hasIndicators: indicators.length > 0,
        indicatorCount: indicators.length,
        showManual: !!result.fallback || indicators.length === 0
      });
    }).catch(function () {
      self.setData({
        recognizing: false,
        fallbackMode: true,
        ocrMessage: '未选择图片或识别失败，可手动录入指标',
        ocrActionText: '选择',
        showLoading: false,
        showManual: true
      });
    });
  },

  onBatchOcr: function () {
    var self = this;
    var limit = membership.getLimit('ocrBatch');
    var remaining = limit === Infinity ? 9 : Math.max(0, limit - membership.getUsage('ocrBatch'));
    var hasQuota = remaining > 0;
    if (!hasQuota && !membership.consumeEntitlement('ocrBatch', 1)) {
      wx.showModal({
        title: '批量识别额度不足',
        content: '购买30份OCR识别包，或开通会员提升每日识别额度。',
        confirmText: '查看识别包',
        success: function (result) {
          if (result.confirm) wx.navigateTo({ url: '/pages/member/pay/index?planId=ocr_pack&planName=OCR批量识别包&price=6.9' });
        }
      });
      return;
    }
    wx.chooseMedia({
      count: Math.max(1, Math.min(9, remaining || 1)),
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: function (response) {
        var files = (response.tempFiles || []).map(function (file) { return file.tempFilePath || file.path; }).filter(Boolean);
        if (!files.length) return;
        self.setData({ recognizing: true, showLoading: true, loadingTitle: '正在批量识别 ' + files.length + ' 份报告' });
        var results = [];
        function next(index) {
          if (index >= files.length) {
            var indicators = results.reduce(function (all, item) { return all.concat(item.indicators || []); }, []);
            self.setData(Object.assign({
              recognizing: false,
              showLoading: false,
              indicators: indicators,
              ocrMessage: '批量识别完成，共解析 ' + files.length + ' 份图片'
            }, getViewState(Object.assign({}, self.data, { recognizing: false, indicators: indicators }))));
            return;
          }
          paddleOcr.compressImage(files[index]).then(function (path) {
            return paddleOcr.recognizeWithRetry(path, { retries: 1 });
          }).then(function (result) {
            results.push(result);
            membership.incrementUsage('ocrBatch');
            next(index + 1);
          }).catch(function () { next(index + 1); });
        }
        next(0);
      }
    });
  },

  onAddManualIndicator: function () {
    var manual = this.data.manualForm;
    if (!manual.name || !manual.value) {
      wx.showToast({
        title: '请填写指标和值',
        icon: 'none'
      });
      return;
    }
    var indicator = paddleOcr.buildIndicatorFromManual(manual);
    var indicators = this.data.indicators.concat(indicator);
    this.setData({
      indicators: indicators,
      indicatorRows: buildIndicatorRows(indicators),
      hasIndicators: indicators.length > 0,
      indicatorCount: indicators.length,
      fallbackMode: false,
      showManual: false,
      manualForm: {
        name: '',
        value: '',
        unit: '',
        range: ''
      },
      ocrMessage: '已添加手动指标'
    });
  },

  onRemoveIndicator: function (event) {
    var index = Number(event.currentTarget.dataset.index);
    var indicators = this.data.indicators.slice();
    if (isNaN(index) || !indicators[index]) return;
    indicators.splice(index, 1);
    this.setData({
      indicators: indicators,
      indicatorRows: buildIndicatorRows(indicators),
      hasIndicators: indicators.length > 0,
      indicatorCount: indicators.length,
      showManual: indicators.length === 0
    });
  },

  onSubmit: function () {
    if (!this.data.form.memberId) {
      wx.showToast({
        title: '请选择成员',
        icon: 'none'
      });
      return;
    }
    if (!this.data.form.hospital.trim()) {
      wx.showToast({
        title: '请输入体检机构',
        icon: 'none'
      });
      return;
    }
    if (!this.data.indicators.length) {
      wx.showToast({
        title: '请先识别或录入指标',
        icon: 'none'
      });
      return;
    }

    this.setData({
      saving: true,
      submitText: '保存中'
    });

    var report = reportStore.addReport({
      memberId: this.data.form.memberId,
      memberName: this.data.form.memberName.replace('（本人）', ''),
      hospital: this.data.form.hospital.trim(),
      checkDate: this.data.form.checkDate,
      imagePath: this.data.imagePath,
      ocrText: this.data.ocrText,
      indicators: this.data.indicators
    });

    this.setData({
      saving: false,
      submitText: '确认归档'
    });
    wx.showToast({
      title: report.abnormalCount ? '已生成复查提醒' : '已归档',
      icon: 'success'
    });
    setTimeout(function () {
      wx.switchTab({
        url: '/pages/reports/index'
      });
    }, 450);
  }
});
