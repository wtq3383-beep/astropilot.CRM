App({
  globalData: {
    appName: '康档管家',
    activeProfileId: 'p_self'
  },
  setActiveProfile(profileId) {
    this.globalData.activeProfileId = profileId;
  }
});
