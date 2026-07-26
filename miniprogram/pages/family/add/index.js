var memberStore = require('../../../utils/members');
var adminStore = require('../../../utils/admin');

var RISK_TAGS = ['高血压', '糖尿病', '高血脂', '冠心病', '脑卒中', '肿瘤史', '肝肾疾病', '过敏史'];

function defaultForm() {
  return {
    name: '',
    relation: '本人',
    gender: '女',
    birthday: '1970-01-01',
    phone: '',
    avatar: adminStore.DEFAULT_AVATAR,
    role: '',
    identity: '',
    riskTags: [],
    allergyNote: '',
    familyHistory: '',
    smoking: '不吸烟',
    drinking: '不饮酒',
    exercise: '每周1-2次',
    sleep: '6-8小时'
  };
}

function optionIndex(options, value, fallback) {
  var index = options.indexOf(value);
  return index >= 0 ? index : fallback;
}

function buildRiskOptions(selectedTags) {
  selectedTags = Array.isArray(selectedTags) ? selectedTags : [];
  return RISK_TAGS.map(function (label) {
    return {
      label: label,
      selected: selectedTags.indexOf(label) >= 0
    };
  });
}

function toggleTag(list, value) {
  list = Array.isArray(list) ? list.slice() : [];
  var index = list.indexOf(value);
  if (index >= 0) {
    list.splice(index, 1);
  } else {
    list.push(value);
  }
  return list;
}

Page({
  data: {
    pageTitle: '新增成员',
    pageDesc: '为家人建立独立健康档案',
    members: [],
    editIndex: -1,
    editId: '',
    form: defaultForm(),
    relationOptions: ['本人', '父亲', '母亲', '配偶', '儿子', '女儿', '其他'],
    relationIndex: 0,
    genderOptions: ['男', '女'],
    genderIndex: 1,
    riskOptions: buildRiskOptions([]),
    smokingOptions: ['不吸烟', '偶尔吸烟', '经常吸烟'],
    drinkingOptions: ['不饮酒', '偶尔饮酒', '经常饮酒'],
    exerciseOptions: ['很少运动', '每周1-2次', '每周3次以上'],
    sleepOptions: ['少于6小时', '6-8小时', '超过8小时'],
    saving: false
  },

  onLoad: function (options) {
    var isEdit = !!(options && options.id);
    wx.setNavigationBarTitle({
      title: isEdit ? '编辑成员' : '新增成员'
    });
    this.setData({
      pageTitle: isEdit ? '编辑成员' : '新增成员',
      pageDesc: isEdit ? '更新成员健康档案信息' : '为家人建立独立健康档案'
    });
    this.loadMember(options || {});
  },

  loadMember: function (options) {
    var members = memberStore.readMembers();
    var index = memberStore.findMemberIndex(members, options.id);
    if (index < 0 && options.index !== undefined) {
      var optionIndexValue = Number(options.index);
      if (!isNaN(optionIndexValue) && members[optionIndexValue]) {
        index = optionIndexValue;
      }
    }

    if (index >= 0) {
      var member = members[index];
      var form = Object.assign(defaultForm(), {
        name: member.name || member.displayName || '',
        relation: member.relation || '成员',
        gender: member.gender || '女',
        birthday: member.birthday || '1970-01-01',
        phone: member.phone || '',
        avatar: member.avatar || adminStore.DEFAULT_AVATAR,
        role: member.role || member.identity || '',
        identity: member.identity || member.role || '',
        riskTags: Array.isArray(member.riskTags) ? member.riskTags : [],
        allergyNote: member.allergyNote || '',
        familyHistory: member.familyHistory || '',
        smoking: member.smoking || '不吸烟',
        drinking: member.drinking || '不饮酒',
        exercise: member.exercise || '每周1-2次',
        sleep: member.sleep || '6-8小时'
      });
      if (adminStore.isSelfRelation(form.relation)) {
        form = adminStore.fillSelfForm(form);
      }

      this.setData({
        members: members,
        editIndex: index,
        editId: member.id,
        form: form,
        relationIndex: optionIndex(this.data.relationOptions, form.relation, 6),
        genderIndex: optionIndex(this.data.genderOptions, form.gender, 1),
        riskOptions: buildRiskOptions(form.riskTags)
      });
      return;
    }

    var selfForm = adminStore.fillSelfForm(defaultForm());
    this.setData({
      members: members,
      editIndex: -1,
      editId: '',
      form: selfForm,
      relationIndex: 0,
      genderIndex: optionIndex(this.data.genderOptions, selfForm.gender, 1),
      riskOptions: buildRiskOptions([])
    });
  },

  onInput: function (event) {
    var field = event.currentTarget.dataset.field;
    if (!field) return;
    var data = {};
    data['form.' + field] = event.detail.value;
    this.setData(data);
  },

  onRelationChange: function (event) {
    var index = Number(event.detail.value || 0);
    var relation = this.data.relationOptions[index];
    var form = Object.assign({}, this.data.form, {
      relation: relation
    });
    var data = {
      relationIndex: index,
      form: form
    };
    if (adminStore.isSelfRelation(relation)) {
      form = adminStore.fillSelfForm(form);
      data.form = form;
      data.genderIndex = optionIndex(this.data.genderOptions, form.gender, 1);
    } else if (adminStore.isSelfRelation(this.data.form.relation)) {
      var adminInfo = adminStore.readAdminProfile();
      if (form.name === adminInfo.name) {
        form.name = '';
      }
      if (form.phone === adminInfo.phone) {
        form.phone = '';
      }
      form.avatar = adminStore.DEFAULT_AVATAR;
      form.role = '';
      form.identity = '';
      data.form = form;
    }
    this.setData({
      relationIndex: data.relationIndex,
      genderIndex: data.genderIndex !== undefined ? data.genderIndex : this.data.genderIndex,
      form: data.form
    });
  },

  onGenderChange: function (event) {
    var index = Number(event.detail.value || 0);
    this.setData({
      genderIndex: index,
      'form.gender': this.data.genderOptions[index]
    });
  },

  onBirthdayChange: function (event) {
    this.setData({
      'form.birthday': event.detail.value
    });
  },

  onRiskTagTap: function (event) {
    var value = event.currentTarget.dataset.value;
    if (!value) return;
    var riskTags = toggleTag(this.data.form.riskTags, value);
    this.setData({
      'form.riskTags': riskTags,
      riskOptions: buildRiskOptions(riskTags)
    });
  },

  onChoiceTap: function (event) {
    var field = event.currentTarget.dataset.field;
    var value = event.currentTarget.dataset.value;
    if (!field || !value) return;
    var data = {};
    data['form.' + field] = value;
    this.setData(data);
  },

  onReset: function () {
    if (this.data.editIndex >= 0) {
      this.loadMember({
        id: this.data.editId
      });
      return;
    }
    var selfForm = adminStore.fillSelfForm(defaultForm());
    this.setData({
      form: selfForm,
      relationIndex: 0,
      genderIndex: optionIndex(this.data.genderOptions, selfForm.gender, 1),
      riskOptions: buildRiskOptions([])
    });
  },

  onSave: function () {
    var form = this.data.form;
    var name = (form.name || '').trim();
    if (!name) {
      wx.showToast({
        title: '请输入成员姓名',
        icon: 'none'
      });
      return;
    }

    this.setData({
      saving: true
    });

    var members = this.data.members.slice();
    var isEdit = this.data.editIndex >= 0;
    var index = this.data.editIndex;
    var oldMember = index >= 0 ? members[index] || {} : {};
    var member = Object.assign({}, oldMember, {
      id: oldMember.id || ('local_' + Date.now()),
      name: name,
      displayName: name,
      relation: form.relation,
      gender: form.gender,
      birthday: form.birthday,
      phone: form.phone || '',
      avatar: form.avatar || adminStore.DEFAULT_AVATAR,
      role: form.role || '',
      identity: form.identity || '',
      riskTags: Array.isArray(form.riskTags) ? form.riskTags : [],
      allergyNote: form.allergyNote || '',
      familyHistory: form.familyHistory || '',
      smoking: form.smoking,
      drinking: form.drinking,
      exercise: form.exercise,
      sleep: form.sleep,
      reportCount: Number(oldMember.reportCount || 0),
      riskLevel: oldMember.riskLevel || 'low',
      abnormalCount: Number(oldMember.abnormalCount || 0)
    });

    if (adminStore.isSelfRelation(form.relation)) {
      var adminInfo = adminStore.saveAdminFromMember(member);
      member = adminStore.applyAdminToMember(member, adminInfo);
      var selfIndex = adminStore.findAdminMemberIndex(members);
      if (selfIndex >= 0 && selfIndex !== index) {
        var existingSelf = members[selfIndex] || {};
        member = Object.assign({}, existingSelf, member, {
          id: existingSelf.id || member.id,
          reportCount: Number(existingSelf.reportCount || member.reportCount || 0),
          riskLevel: existingSelf.riskLevel || member.riskLevel || 'low',
          abnormalCount: Number(existingSelf.abnormalCount || member.abnormalCount || 0)
        });
        index = selfIndex;
        isEdit = true;
      }
    }

    if (isEdit) {
      members[index] = member;
    } else {
      members.push(member);
      index = members.length - 1;
    }

    members = memberStore.saveMembers(members);
    memberStore.setActiveMemberId(member.id);

    this.setData({
      members: members,
      editIndex: index,
      editId: member.id,
      saving: false
    });

    wx.showToast({
      title: isEdit ? '已保存' : '已添加',
      icon: 'success'
    });

    setTimeout(function () {
      wx.navigateBack({
        fail: function () {
          wx.switchTab({
            url: '/pages/family/index'
          });
        }
      });
    }, 350);
  }
});
