/* ============================================================
   编辑成员页 — 康档管家
   数据源：userStorage(本人) / memberStore(全员)
   ============================================================ */

var memberStore = require('../../../utils/members');
var adminStore = require('../../../utils/admin');
var userStorage = require('../../../utils/userStorage');

var RELATIONS = ['本人', '配偶', '父亲', '母亲', '儿子', '女儿', '兄弟', '姐妹', '其他亲属'];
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

function buildTagList(defaults, selectedSet) {
  return defaults.map(function (name) {
    return { name: name, selected: !!selectedSet[name] };
  });
}

function selectedCount(tags) {
  return tags.filter(function (t) { return t.selected; }).length;
}

function getSelectedNames(tags) {
  return tags.filter(function (t) { return t.selected; }).map(function (t) { return t.name; });
}

function getPickerIndex(arr, value) {
  var idx = arr.indexOf(value);
  return idx >= 0 ? idx : 0;
}

Page({
  data: {
    isEdit: false,
    editingId: '',

    form: {
      name: '',
      relation: '本人',
      gender: '女',
      birthday: '1990-01-01',
      avatar: '',
      smoking: 'never',
      drinking: 'never'
    },

    relationOptions: RELATIONS,
    relationIndex: 0,
    genderOptions: GENDERS,
    genderIndex: 0,
    smokingLabels: SMOKING_LABELS,
    smokingIndex: 0,
    drinkingLabels: DRINKING_LABELS,
    drinkingIndex: 0,

    historyTags: buildTagList(DEFAULT_HISTORY, {}),
    historySelectedCount: 0,

    allergyTags: buildTagList(DEFAULT_ALLERGIES, {}),
    allergySelectedCount: 0
  },

  onLoad: function (options) {
    var id = options.id || '';
    if (id) {
      this.loadMember(id);
    } else {
      wx.setNavigationBarTitle({ title: '新增成员' });
    }
  },

  /* ---- 加载已有成员 ---- */
  loadMember: function (id) {
    wx.setNavigationBarTitle({ title: '编辑成员' });
    var members = memberStore.readMembers();
    var idx = memberStore.findMemberIndex(members, id);
    if (idx < 0) {
      wx.showToast({ title: '成员不存在', icon: 'none' });
      return;
    }

    /* 本人 → 从 userStorage 加载最新数据 */
    var item = members[idx];
    if (item.relation === '本人' || String(item.id) === adminStore.ADMIN_ID) {
      var u = userStorage.getUser();
      item.name = u.name;
      item.avatar = u.avatar;
      item.gender = u.gender;
      item.birthday = u.birthday;
      item.smoking = u.smoking;
      item.drinking = u.drinking;
      item.riskTags = u.riskTags;
      item.allergies = u.allergies;
    }

    var historySet = {};
    (Array.isArray(item.riskTags) ? item.riskTags : []).forEach(function (t) { historySet[t] = true; });
    var allergySet = {};
    (Array.isArray(item.allergies) ? item.allergies : []).forEach(function (t) { allergySet[t] = true; });

    this.setData({
      isEdit: true,
      editingId: id,
      form: {
        name: item.name || '',
        relation: item.relation || '成员',
        gender: item.gender || '女',
        birthday: item.birthday || '1990-01-01',
        avatar: item.avatar || '',
        smoking: item.smoking || 'never',
        drinking: item.drinking || 'never'
      },
      relationIndex: getPickerIndex(RELATIONS, item.relation || '成员'),
      genderIndex: getPickerIndex(GENDERS, item.gender || '女'),
      smokingIndex: getPickerIndex(SMOKING_VALUES, item.smoking || 'never'),
      drinkingIndex: getPickerIndex(DRINKING_VALUES, item.drinking || 'never'),
      historyTags: buildTagList(DEFAULT_HISTORY, historySet),
      historySelectedCount: selectedCount(buildTagList(DEFAULT_HISTORY, historySet)),
      allergyTags: buildTagList(DEFAULT_ALLERGIES, allergySet),
      allergySelectedCount: selectedCount(buildTagList(DEFAULT_ALLERGIES, allergySet))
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

  /* 选择本人 → 自动回填 userStorage */
  onRelationChange: function (e) {
    var idx = Number(e.detail.value);
    var relation = RELATIONS[idx] || '本人';
    this.setData({ relationIndex: idx, 'form.relation': relation });

    if (relation === '本人') {
      var u = userStorage.getUser();
      if (u.name && u.name !== '未设置') {
        this.setData({
          'form.name': u.name,
          'form.gender': u.gender || '女',
          'form.birthday': u.birthday || '1990-01-01',
          'form.avatar': u.avatar || '',
          'form.smoking': u.smoking || 'never',
          'form.drinking': u.drinking || 'never',
          genderIndex: getPickerIndex(GENDERS, u.gender || '女'),
          smokingIndex: getPickerIndex(SMOKING_VALUES, u.smoking || 'never'),
          drinkingIndex: getPickerIndex(DRINKING_VALUES, u.drinking || 'never'),
          historyTags: buildTagList(DEFAULT_HISTORY, u.riskTags),
          historySelectedCount: (u.riskTags || []).length,
          allergyTags: buildTagList(DEFAULT_ALLERGIES, u.allergies),
          allergySelectedCount: (u.allergies || []).length
        });
      }
    }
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

  /* ---- 病史标签 ---- */
  onToggleHistory: function (e) {
    var name = e.currentTarget.dataset.name;
    var tags = this.data.historyTags.slice();
    for (var i = 0; i < tags.length; i++) {
      if (tags[i].name === name) { tags[i].selected = !tags[i].selected; break; }
    }
    this.setData({ historyTags: tags, historySelectedCount: selectedCount(tags) });
  },

  /* ---- 过敏源标签 ---- */
  onToggleAllergy: function (e) {
    var name = e.currentTarget.dataset.name;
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
            name: '', relation: '本人', gender: '女', birthday: '1990-01-01',
            avatar: '', smoking: 'never', drinking: 'never'
          },
          relationIndex: 0, genderIndex: 0, smokingIndex: 0, drinkingIndex: 0,
          historyTags: buildTagList(DEFAULT_HISTORY, {}), historySelectedCount: 0,
          allergyTags: buildTagList(DEFAULT_ALLERGIES, {}), allergySelectedCount: 0
        });
      }
    });
  },

  /* ---- 保存 ---- */
  onSave: function () {
    var form = this.data.form;
    if (!form.name || !form.name.trim()) {
      wx.showToast({ title: '请填写成员姓名', icon: 'none' });
      return;
    }
    if (!form.birthday) {
      wx.showToast({ title: '请选择出生日期', icon: 'none' });
      return;
    }

    var isSelf = form.relation === '本人';
    var payload = {
      name: form.name.trim(),
      displayName: form.name.trim(),
      relation: form.relation,
      gender: form.gender,
      birthday: form.birthday,
      avatar: form.avatar,
      smoking: form.smoking,
      drinking: form.drinking,
      riskTags: getSelectedNames(this.data.historyTags),
      allergies: getSelectedNames(this.data.allergyTags)
    };

    /* 本人 → 写入 userStorage + adminStore */
    if (isSelf) {
      userStorage.saveUser({
        avatar: payload.avatar,
        name: payload.name,
        gender: payload.gender,
        birthday: payload.birthday,
        smoking: payload.smoking,
        drinking: payload.drinking,
        riskTags: payload.riskTags,
        allergies: payload.allergies
      });
      adminStore.saveAdminFromMember(payload);
    }

    if (this.data.isEdit) {
      var members = memberStore.readMembers();
      var idx = memberStore.findMemberIndex(members, this.data.editingId);
      if (idx >= 0) {
        Object.assign(members[idx], payload, { id: members[idx].id });
        memberStore.saveMembers(members);
      }
    } else {
      var newMember = Object.assign({}, payload, {
        id: 'member_' + Date.now(),
        reportCount: 0,
        riskLevel: 'low',
        abnormalCount: 0
      });
      var members = memberStore.readMembers();
      members.push(newMember);
      memberStore.saveMembers(members);
      if (isSelf) memberStore.setActiveMemberId(newMember.id);
    }

    wx.showToast({ title: '保存成功', icon: 'success' });
    setTimeout(function () { wx.navigateBack(); }, 1200);
  }
});
