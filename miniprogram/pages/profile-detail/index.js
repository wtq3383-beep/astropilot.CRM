Page({
  data: {
    form: {
      nickname: '康档用户',
      realName: '张三',
      gender: '男',
      birthday: '1995-05-12',
      phone: '13800000000'
    },
    genderOptions: ['男', '女'],
    genderIndex: 0
  },
  onLoad() {
    wx.setNavigationBarTitle({
      title: '我的档案'
    });
  },
  onInput(event) {
    const { field } = event.currentTarget.dataset;
    this.setData({
      [`form.${field}`]: event.detail.value
    });
  },
  onBirthdayChange(event) {
    this.setData({
      'form.birthday': event.detail.value
    });
  },
  onGenderChange(event) {
    const genderIndex = Number(event.detail.value);
    this.setData({
      genderIndex,
      'form.gender': this.data.genderOptions[genderIndex]
    });
  },
  saveProfile() {
    wx.showToast({
      title: '档案已保存',
      icon: 'success'
    });
  }
});
