var MEMBERS_KEY = 'members';
var LEGACY_MEMBERS_KEY = 'family_profiles';
var ACTIVE_MEMBER_KEY = 'active_family_profile_id';
var storage = require('./storage');
var permissions = require('./permissions');

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function getStorageArray(key) {
  return storage.getArray(key);
}

function setStorageArray(key, value) {
  if (!storage.set(key, safeArray(value))) {
    wx.showToast({
      title: '保存失败',
      icon: 'none'
    });
  }
}

function normalizeMember(item, index) {
  item = item || {};
  var name = item.name || item.displayName || item.realName || item.nickname || '';
  var id = item.id || ('member_' + Date.now() + '_' + index);
  return permissions.decorateMember(Object.assign({}, item, {
    id: id,
    name: name,
    displayName: name,
    relation: item.relation || '成员',
    gender: item.gender || '女',
    birthday: item.birthday || '1970-01-01',
    phone: item.phone || '',
    avatar: item.avatar || '',
    role: item.role || item.identity || '',
    identity: item.identity || item.role || '',
    roleKey: item.roleKey || (id === 'admin_self' ? permissions.ROLE_OWNER : permissions.ROLE_MEMBER),
    riskTags: safeArray(item.riskTags),
    allergyNote: item.allergyNote || '',
    familyHistory: item.familyHistory || '',
    smoking: item.smoking || '不吸烟',
    drinking: item.drinking || '不饮酒',
    exercise: item.exercise || '每周1-2次',
    sleep: item.sleep || '6-8小时',
    reportCount: Number(item.reportCount || 0),
    riskLevel: item.riskLevel || 'low',
    abnormalCount: Number(item.abnormalCount || 0)
  }));
}

function normalizeMembers(list) {
  return safeArray(list).map(function (item, index) {
    return normalizeMember(item, index);
  });
}

function readMembers() {
  var members = normalizeMembers(getStorageArray(MEMBERS_KEY));
  if (!members.length) {
    members = normalizeMembers(getStorageArray(LEGACY_MEMBERS_KEY));
    if (members.length) {
      setStorageArray(MEMBERS_KEY, members);
    }
  }
  return members;
}

function saveMembers(members) {
  var normalized = normalizeMembers(members);
  setStorageArray(MEMBERS_KEY, normalized);
  setStorageArray(LEGACY_MEMBERS_KEY, normalized);
  return normalized;
}

function findMemberIndex(members, id) {
  if (!id && id !== 0) return -1;
  var target = String(id);
  for (var i = 0; i < members.length; i++) {
    if (String(members[i].id) === target) return i;
  }
  return -1;
}

function getActiveMemberId(members) {
  try {
    var storedId = wx.getStorageSync(ACTIVE_MEMBER_KEY);
    if (findMemberIndex(members, storedId) >= 0) return storedId;
  } catch (error) {}
  return members[0] ? members[0].id : '';
}

function setActiveMemberId(id) {
  try {
    wx.setStorageSync(ACTIVE_MEMBER_KEY, id || '');
  } catch (error) {}
}

function getAvatarLetter(member) {
  var name = member && (member.name || member.displayName);
  return name ? name.slice(0, 1) : '家';
}

module.exports = {
  MEMBERS_KEY: MEMBERS_KEY,
  LEGACY_MEMBERS_KEY: LEGACY_MEMBERS_KEY,
  ACTIVE_MEMBER_KEY: ACTIVE_MEMBER_KEY,
  readMembers: readMembers,
  saveMembers: saveMembers,
  normalizeMember: normalizeMember,
  findMemberIndex: findMemberIndex,
  getActiveMemberId: getActiveMemberId,
  setActiveMemberId: setActiveMemberId,
  getAvatarLetter: getAvatarLetter
};
