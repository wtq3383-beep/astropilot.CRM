const reportService = require('../../services/report');

function formatProfileMeta(profile) {
  const relationGenderMap = {
    本人: '',
    父亲: '',
    母亲: '',
    配偶: profile.gender || '',
    儿子: '',
    女儿: '',
    其他: profile.gender || ''
  };
  const genderText = relationGenderMap[profile.relation];
  return [profile.relation, genderText, `${profile.age} 岁`].filter(Boolean).join(' · ');
}

Page({
  data: {
    profiles: [],
    activeProfileId: '',
    loading: true,
    saving: false,
    error: '',
    formMode: 'create',
    editingId: '',
    form: {
      displayName: '',
      relation: '母亲',
      gender: '女',
      birthday: '1970-01-01'
    },
    relationOptions: ['本人', '父亲', '母亲', '配偶', '儿子', '女儿', '其他'],
    relationIndex: 2,
    genderOptions: ['男', '女'],
    genderIndex: 1
  },
  onShow() {
    this.loadProfiles();
  },
  loadProfiles() {
    this.setData({
      loading: true,
      error: ''
    });
    reportService.getProfiles().then((profiles) => {
      const normalizedProfiles = profiles.map((item) => ({
        ...item,
        metaText: formatProfileMeta(item)
      }));
      this.setData({
        profiles: normalizedProfiles,
        activeProfileId: reportService.getActiveProfileId(),
        loading: false,
        saving: false
      });
    }).catch(() => {
      this.setData({
        loading: false,
        error: '家庭档案加载失败'
      });
    });
  },
  switchProfile(event) {
    const { id } = event.currentTarget.dataset;
    reportService.setActiveProfileId(id);
    this.setData({ activeProfileId: id });
    wx.showToast({
      title: '已切换档案对象',
      icon: 'success'
    });
  },
  startCreate() {
    this.resetForm();
    wx.pageScrollTo({
      selector: '.add-member-panel',
      duration: 260
    });
  },
  onInput(event) {
    const { field } = event.currentTarget.dataset;
    this.setData({
      [`form.${field}`]: event.detail.value
    });
  },
  onRelationChange(event) {
    const relationIndex = Number(event.detail.value);
    const relation = this.data.relationOptions[relationIndex];
    this.setData({
      'form.relation': relation,
      relationIndex
    });
  },
  onGenderChange(event) {
    const genderIndex = Number(event.detail.value);
    const gender = this.data.genderOptions[genderIndex];
    this.setData({
      'form.gender': gender,
      genderIndex
    });
  },
  onBirthdayChange(event) {
    this.setData({
      'form.birthday': event.detail.value
    });
  },
  resetForm() {
    this.setData({
      formMode: 'create',
      editingId: '',
      form: {
        displayName: '',
        relation: '母亲',
        gender: '女',
        birthday: '1970-01-01'
      },
      relationIndex: 2,
      genderIndex: 1
    });
  },
  startEdit(event) {
    const { id } = event.currentTarget.dataset;
    const target = this.data.profiles.find((item) => item.id === id);
    if (!target) return;

    this.setData({
      formMode: 'edit',
      editingId: id,
      form: {
        displayName: target.displayName,
        relation: target.relation,
        gender: target.gender,
        birthday: target.birthday || '1970-01-01'
      },
      relationIndex: Math.max(this.data.relationOptions.indexOf(target.relation), 0),
      genderIndex: Math.max(this.data.genderOptions.indexOf(target.gender), 0)
    });
  },
  submitForm() {
    const { form, formMode, editingId } = this.data;
    if (!form.displayName.trim()) {
      wx.showToast({
        title: '请先填写姓名',
        icon: 'none'
      });
      return;
    }

    this.setData({ saving: true });
    const action = formMode === 'edit'
      ? reportService.updateProfile(editingId, {
          displayName: form.displayName.trim(),
          relation: form.relation,
          gender: form.gender,
          birthday: form.birthday
        })
      : reportService.createProfile({
          profileType: 'family_member',
          displayName: form.displayName.trim(),
          relation: form.relation,
          gender: form.gender,
          birthday: form.birthday
        });

    action.then(() => {
      wx.showToast({
        title: formMode === 'edit' ? '成员已更新' : '成员已添加',
        icon: 'success'
      });
      this.resetForm();
      this.loadProfiles();
    }).catch((error) => {
      wx.showToast({
        title: error && error.message ? error.message : '保存失败',
        icon: 'none'
      });
      this.setData({ saving: false });
    });
  },
  removeProfile(event) {
    const { id, name } = event.currentTarget.dataset;
    wx.showModal({
      title: '删除档案成员',
      content: `确认删除 ${name} 吗？如该成员已有报告，将阻止删除。`,
      success: (res) => {
        if (!res.confirm) return;

        reportService.deleteProfile(id).then(() => {
          wx.showToast({
            title: '成员已删除',
            icon: 'success'
          });
          if (id === this.data.activeProfileId) {
            reportService.setActiveProfileId('p_self');
          }
          this.resetForm();
          this.loadProfiles();
        }).catch((error) => {
          wx.showToast({
            title: error && error.message ? error.message : '删除失败',
            icon: 'none'
          });
        });
      }
    });
  }
});
