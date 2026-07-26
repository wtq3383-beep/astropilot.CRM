const env = require('../../config/env');
const request = require('../../utils/request');
const memberStore = require('../../utils/members');
const adminStore = require('../../utils/admin');

var _profilesCache = null;
var _profilesCacheTime = 0;
var CACHE_TTL = 30 * 1000;

function getActiveProfileId() {
  var app = getApp();
  if (app.globalData.activeProfileId) return app.globalData.activeProfileId;
  var members = memberStore.readMembers();
  return memberStore.getActiveMemberId(members) || (members[0] && members[0].id) || adminStore.ADMIN_ID;
}

function setActiveProfileId(profileId) {
  var app = getApp();
  app.setActiveProfile(profileId);
  memberStore.setActiveMemberId(profileId);
  try {
    wx.removeStorageSync('dashboard_cache_' + profileId);
  } catch (error) {}
}

function getAge(birthday) {
  if (!birthday) return '';
  var year = Number(String(birthday).slice(0, 4));
  if (!year) return '';
  return Math.max(new Date().getFullYear() - year, 0);
}

function readLocalProfiles() {
  var adminInfo = adminStore.readAdminProfile();
  var members = adminStore.syncAdminToMembers(memberStore.readMembers(), adminInfo);
  members = memberStore.saveMembers(members);
  return members.map(function (item) {
    return {
      id: String(item.id),
      name: item.name || item.displayName || '',
      displayName: item.displayName || item.name || '',
      avatar: item.avatar || adminStore.DEFAULT_AVATAR,
      relation: item.relation || '成员',
      age: item.age || getAge(item.birthday),
      latestCheckDate: item.latestCheckDate || '暂无报告'
    };
  });
}

function loadProfiles() {
  var localProfiles = readLocalProfiles();
  if (env.useMock) return Promise.resolve(localProfiles);

  return request({ url: '/profiles' }).then(function (profiles) {
    return (profiles || []).map(function (p) {
      return {
        id: String(p.id),
        name: p.name || '',
        displayName: p.displayName || p.name || '',
        avatar: p.avatar || '',
        relation: p.relation || '本人',
        age: p.age || '',
        latestCheckDate: p.latestCheckDate || ''
      };
    });
  }).catch(function () {
    return localProfiles;
  });
}

function getProfiles() {
  if (_profilesCache && (Date.now() - _profilesCacheTime) < CACHE_TTL) {
    return _profilesCache;
  }
  loadProfiles().then(function (profiles) {
    _profilesCache = profiles;
    _profilesCacheTime = Date.now();
  }).catch(function () {});
  return _profilesCache || readLocalProfiles();
}

function preloadProfiles() {
  return loadProfiles().then(function (profiles) {
    _profilesCache = profiles;
    _profilesCacheTime = Date.now();
    return profiles;
  });
}

module.exports = {
  getActiveProfileId: getActiveProfileId,
  setActiveProfileId: setActiveProfileId,
  getProfiles: getProfiles,
  preloadProfiles: preloadProfiles
};
