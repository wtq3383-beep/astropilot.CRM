var memberStore = require('../../utils/members');

function cloneMember(member) {
  member = member || {};
  return {
    id: member.id || '',
    name: member.name || member.displayName || '',
    displayName: member.name || member.displayName || '',
    relation: member.relation || '成员',
    gender: member.gender || '女',
    birthday: member.birthday || '1970-01-01',
    phone: member.phone || '',
    role: member.role || '',
    reportCount: Number(member.reportCount || 0),
    riskLevel: member.riskLevel || 'low',
    abnormalCount: Number(member.abnormalCount || 0)
  };
}

function optionIndex(options, value, fallback) {
  var index = options.indexOf(value);
  return index >= 0 ? index : fallback;
}

Page({
  data: {
    members: [],
    index: -1,
    memberId: '',
    form: cloneMember(),
    relationOptions: ['本人', '父亲', '母亲', '配偶', '儿子', '女儿', '其他', '成员'],
    relationIndex: 7,
    genderOptions: ['男', '女'],
    genderIndex: 1
  },

  onLoad: function (options) {
    wx.setNavigationBarTitle({
      title: '成员档案'
    });
    this.loadMember(options || {});
  },

  onShow: function () {
    if (this.data.memberId) {
      this.loadMember({
        id: this.data.memberId
      });
    }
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

    if (index < 0) {
      wx.showToast({
        title: '成员不存在',
        icon: 'none'
      });
      this.setData({
        members: members,
        index: -1,
        memberId: '',
        form: cloneMember()
      });
      return;
    }

    var form = cloneMember(members[index]);
    this.setData({
      members: members,
      index: index,
      memberId: form.id,
      form: form,
      relationIndex: optionIndex(this.data.relationOptions, form.relation, 7),
      genderIndex: optionIndex(this.data.genderOptions, form.gender, 1)
    });
  },

  onInput: function (event) {
    var field = event.currentTarget.dataset.field;
    if (!field) return;
    var data = {};
    data['form.' + field] = event.detail.value;
    this.setData(data);
  },

  onBirthdayChange: function (event) {
    this.setData({
      'form.birthday': event.detail.value
    });
  },

  onGenderChange: function (event) {
    var genderIndex = Number(event.detail.value || 0);
    this.setData({
      genderIndex: genderIndex,
      'form.gender': this.data.genderOptions[genderIndex]
    });
  },

  onRelationChange: function (event) {
    var relationIndex = Number(event.detail.value || 0);
    this.setData({
      relationIndex: relationIndex,
      'form.relation': this.data.relationOptions[relationIndex]
    });
  },

  saveProfile: function () {
    var index = this.data.index;
    var form = cloneMember(this.data.form);
    form.name = (form.name || '').trim();
    form.displayName = form.name;

    if (index < 0 || !this.data.members[index]) {
      wx.showToast({
        title: '成员不存在',
        icon: 'none'
      });
      return;
    }

    if (!form.name) {
      wx.showToast({
        title: '请输入成员姓名',
        icon: 'none'
      });
      return;
    }

    var members = this.data.members.slice();
    members[index] = form;
    members = memberStore.saveMembers(members);
    memberStore.setActiveMemberId(form.id);

    this.setData({
      members: members,
      form: form
    });

    wx.showToast({
      title: '档案已保存',
      icon: 'success'
    });

    setTimeout(function () {
      wx.navigateBack();
    }, 350);
  }
});
