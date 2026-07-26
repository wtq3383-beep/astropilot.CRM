var membership = require('./services/membership');
var permissions = require('./utils/permissions');
var referral = require('./services/referral');

App({
  globalData: {
    appName: '康档管家',
    activeProfileId: null,
    memberLevel: membership.getLevel(),
    memberExpireAt: null,
    largeFontMode: false
  },

  onLaunch: function (options) {
    try {
      this.globalData.memberExpireAt = wx.getStorageSync('member_expire_at') || null;
      this.globalData.largeFontMode = wx.getStorageSync('elderMode') || false;
    } catch (e) {}
    var invite = options && options.query && options.query.familyInvite;
    if (invite) permissions.acceptInvite(invite);
    var referralCode = options && options.query && options.query.invite;
    if (referralCode) referral.acceptInviteCode(referralCode);
  },

  setActiveProfile: function (profileId) {
    this.globalData.activeProfileId = profileId || null;
  }
});
