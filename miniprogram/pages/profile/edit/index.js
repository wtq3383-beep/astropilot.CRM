/* ============================================================
   编辑个人资料 — 康档管家
   同源 userStorage，三页面同步
   ============================================================ */

var userStorage = require('../../../utils/userStorage');
var memberStore = require('../../../utils/members');
var adminStore = require('../../../utils/admin');

var GENDERS = ['女', '男'];
var SMOKING_LABELS = ['不吸烟', '偶尔吸', '经常吸'];
var SMOKING_VALUES = ['never', 'occasionally', 'often'];
var DRINKING_LABELS = ['不饮酒', '偶尔饮', '经常饮'];
var DRINKING_VALUES = ['never', 'occasionally', 'often'];

var DEFAULT_HISTORY = [
  '高血压', '糖尿病', '高血脂', '高尿酸', '痛风',
  '冠心病', '中风/脑卒中', '甲状腺疾病', '肿瘤', '其他慢性病'
];

var DEFAULT_ALLERGIES = [
  '青霉素', '磺胺类', '海鲜', '花粉', '尘螨',
  '乳胶', '坚果', '鸡蛋', '牛奶', '其他过敏'
];

function buildTagList(defaults, selectedNames) {
  var set = {};
  (Array.isArray(selectedNames) ? selectedNames : []).forEach(function (n) { set[n] = true; });
  return defaults.map(function (name) {
    return { name: name, selected: !!set[name] };
  });
}

function selectedCount(tags) {
  return tags.filter(function (t) { return t.selected; }).length;
}

function getSelectedNames(tags) {
  return tags.filter(function (t) { return t.selected; }).map(function (t) { return t.name; });
}

function idxOf(arr, val) {
  var i = arr.indexOf(val);
  return i >= 0 ? i : 0;
}

Page({
  data: {
    form: {
      avatar: '',
      name: '',
      gender: '女',
      birthday: '1990-01-01',
      smoking: 'never',
      drinking: 'never'
    },
    genderOptions: GENDERS,
    genderIndex: 0,
    smokingLabels: SMOKING_LABELS,
    smokingIndex: 0,
    drinkingLabels: DRINKING_LABELS,
    drinkingIndex: 0,
    historyTags: buildTagList(DEFAULT_HISTORY, []),
    historySelectedCount: 0,
    allergyTags: buildTagList(DEFAULT_ALLERGIES, []),
    allergySelectedCount: 0
  },

  onLoad: function () {
    wx.setNavigationBarTitle({ title: '编辑个人资料' });
    this.loadUser();
  },

  /* 从统一数据源加载 */
  loadUser: function () {
    var u = userStorage.getFormDefaults();
    var historyTags = buildTagList(DEFAULT_HISTORY, u.riskTags);
    var allergyTags = buildTagList(DEFAULT_ALLERGIES, u.allergies);

    this.setData({
      form: {
        avatar: u.avatar || '',
        name: u.name || '',
        gender: u.gender || '女',
        birthday: u.birthday || '1990-01-01',
        smoking: u.smoking || 'never',
        drinking: u.drinking || 'never'
      },
      genderIndex: idxOf(GENDERS, u.gender || '女'),
      smokingIndex: idxOf(SMOKING_VALUES, u.smoking || 'never'),
      drinkingIndex: idxOf(DRINKING_VALUES, u.drinking || 'never'),
      historyTags: historyTags,
      historySelectedCount: selectedCount(historyTags),
      allergyTags: allergyTags,
      allergySelectedCount: selectedCount(allergyTags)
    });
  },

  /* ---- 表单输入 ---- */
  onInput: function (e) {
    var field = e.currentTarget.dataset.field;
    if (!field) return;
    var obj = {};
    obj['form.' + field] = e.detail.value;
    this.setData(obj);
  },

  onGenderChange: function (e) {
    var idx = Number(e.detail.value);
    this.setData({ genderIndex: idx, 'form.gender': GENDERS[idx] || '女' });
  },

  onBirthdayChange: function (e) {
    this.setData({ 'form.birthday': e.detail.value });
  },

  onSmokingChange: function (e) {
    var idx = Number(e.detail.value);
    this.setData({ smokingIndex: idx, 'form.smoking': SMOKING_VALUES[idx] || 'never' });
  },

  onDrinkingChange: function (e) {
    var idx = Number(e.detail.value);
    this.setData({ drinkingIndex: idx, 'form.drinking': DRINKING_VALUES[idx] || 'never' });
  },

  /* ---- 头像 ---- */
  onAvatarTap: function () {
    var self = this;
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: function (res) {
        var path = res.tempFilePaths && res.tempFilePaths[0];
        if (path) self.setData({ 'form.avatar': path });
      }
    });
  },

  /* ---- 标签切换（委托给组件） ---- */
  onToggleHistory: function (e) {
    var name = e.detail.name;
    var tags = this.data.historyTags.slice();
    for (var i = 0; i < tags.length; i++) {
      if (tags[i].name === name) { tags[i].selected = !tags[i].selected; break; }
    }
    this.setData({ historyTags: tags, historySelectedCount: selectedCount(tags) });
  },

  onToggleAllergy: function (e) {
    var name = e.detail.name;
    var tags = this.data.allergyTags.slice();
    for (var i = 0; i < tags.length; i++) {
      if (tags[i].name === name) { tags[i].selected = !tags[i].selected; break; }
    }
    this.setData({ allergyTags: tags, allergySelectedCount: selectedCount(tags) });
  },

  onAddCustomHistory: function () {
    var self = this;
    wx.showModal({
      title: '添加病史',
      editable: true,
      placeholderText: '请输入病史名称',
      success: function (res) {
        if (res.confirm && res.content && res.content.trim()) {
          var tags = self.data.historyTags.slice();
          tags.push({ name: res.content.trim(), selected: true });
          self.setData({ historyTags: tags, historySelectedCount: selectedCount(tags) });
        }
      }
    });
  },

  onAddCustomAllergy: function () {
    var self = this;
    wx.showModal({
      title: '添加过敏源',
      editable: true,
      placeholderText: '请输入过敏源名称',
      success: function (res) {
        if (res.confirm && res.content && res.content.trim()) {
          var tags = self.data.allergyTags.slice();
          tags.push({ name: res.content.trim(), selected: true });
          self.setData({ allergyTags: tags, allergySelectedCount: selectedCount(tags) });
        }
      }
    });
  },

  /* ---- 重置 ---- */
  onReset: function () {
    var self = this;
    wx.showModal({
      title: '确认重置',
      content: '所有已填写的信息将被清空。',
      confirmText: '重置',
      confirmColor: '#d9473f',
      success: function (res) {
        if (!res.confirm) return;
        self.setData({
          form: {
            avatar: '', name: '', gender: '女', birthday: '1990-01-01',
            smoking: 'never', drinking: 'never'
          },
          genderIndex: 0, smokingIndex: 0, drinkingIndex: 0,
          historyTags: buildTagList(DEFAULT_HISTORY, []),
          historySelectedCount: 0,
          allergyTags: buildTagList(DEFAULT_ALLERGIES, []),
          allergySelectedCount: 0
        });
      }
    });
  },

  /* ---- 保存 ---- */
  onSave: function () {
    var form = this.data.form;
    if (!form.name || !form.name.trim()) {
      wx.showToast({ title: '请填写姓名', icon: 'none' });
      return;
    }

    /* 1. 写入统一数据源 */
    var saved = userStorage.saveUser({
      avatar: form.avatar,
      name: form.name.trim(),
      gender: form.gender,
      birthday: form.birthday,
      smoking: form.smoking,
      drinking: form.drinking,
      riskTags: getSelectedNames(this.data.historyTags),
      allergies: getSelectedNames(this.data.allergyTags)
    });

    /* 2. 同步 adminStore（兼容旧逻辑） */
    adminStore.saveAdminProfile({
      id: 'admin_self',
      name: saved.name,
      avatar: saved.avatar,
      gender: saved.gender,
      birthday: saved.birthday,
      phone: saved.phone,
      identity: '家庭健康管理员',
      role: '家庭健康管理员',
      relation: '本人'
    });

    /* 3. 同步到成员列表 */
    var result = userStorage.syncToMembers(memberStore.readMembers());
    memberStore.saveMembers(result.members);
    if (result.found) {
      var members = memberStore.readMembers();
      for (var i = 0; i < members.length; i++) {
        if (members[i].relation === '本人') {
          memberStore.setActiveMemberId(members[i].id);
          break;
        }
      }
    }

    wx.showToast({ title: '保存成功', icon: 'success' });
    setTimeout(function () { wx.navigateBack(); }, 1200);
  }
});
