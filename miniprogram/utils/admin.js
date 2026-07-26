var ADMIN_KEY = 'admin_profile';
var LEGACY_ADMIN_KEY = 'profile_admin_info';
var DEFAULT_AVATAR = '/assets/logo.png';
var ADMIN_ID = 'admin_self';
var ADMIN_IDENTITY = '家庭健康管理员';
var storage = require('./storage');

function readStorage(key) {
  return storage.getObject(key);
}

function writeStorage(key, value) {
  if (!storage.set(key, value)) {
    wx.showToast({
      title: '保存失败',
      icon: 'none'
    });
  }
}

function normalizeAdminProfile(value) {
  value = value || {};
  var identity = value.identity || value.role || ADMIN_IDENTITY;
  return {
    id: value.id || ADMIN_ID,
    name: value.name || value.displayName || value.realName || value.nickname || 'linda',
    avatar: value.avatar || value.avatarUrl || DEFAULT_AVATAR,
    phone: value.phone || '',
    identity: identity,
    role: identity,
    relation: '本人',
    gender: value.gender || '女',
    birthday: value.birthday || '1990-01-01'
  };
}

function readAdminProfile() {
  var profile = readStorage(ADMIN_KEY);
  if (!profile.name && !profile.phone) {
    profile = readStorage(LEGACY_ADMIN_KEY);
  }
  profile = normalizeAdminProfile(profile);
  writeStorage(ADMIN_KEY, profile);
  writeStorage(LEGACY_ADMIN_KEY, profile);
  return profile;
}

function saveAdminProfile(profile) {
  var normalized = normalizeAdminProfile(profile);
  writeStorage(ADMIN_KEY, normalized);
  writeStorage(LEGACY_ADMIN_KEY, normalized);
  return normalized;
}

function isSelfRelation(relation) {
  return relation === '本人';
}

function findAdminMemberIndex(members) {
  members = Array.isArray(members) ? members : [];
  for (var i = 0; i < members.length; i++) {
    if (members[i] && (members[i].id === ADMIN_ID || members[i].relation === '本人')) {
      return i;
    }
  }
  return -1;
}

function applyAdminToMember(member, adminProfile) {
  member = member || {};
  adminProfile = normalizeAdminProfile(adminProfile || readAdminProfile());
  return Object.assign({}, member, {
    id: member.id || ADMIN_ID,
    name: adminProfile.name,
    displayName: adminProfile.name,
    avatar: adminProfile.avatar,
    phone: adminProfile.phone,
    role: adminProfile.role,
    identity: adminProfile.identity,
    relation: '本人',
    gender: adminProfile.gender || member.gender || '女',
    birthday: adminProfile.birthday || member.birthday || '1990-01-01'
  });
}

function syncAdminToMembers(members, adminProfile) {
  members = Array.isArray(members) ? members.slice() : [];
  adminProfile = normalizeAdminProfile(adminProfile || readAdminProfile());
  var index = findAdminMemberIndex(members);
  if (index >= 0) {
    members[index] = applyAdminToMember(members[index], adminProfile);
  }
  return members;
}

function fillSelfForm(form, adminProfile) {
  form = form || {};
  adminProfile = normalizeAdminProfile(adminProfile || readAdminProfile());
  return Object.assign({}, form, {
    name: adminProfile.name,
    relation: '本人',
    gender: adminProfile.gender || form.gender || '女',
    birthday: adminProfile.birthday || form.birthday || '1990-01-01',
    phone: adminProfile.phone || '',
    role: adminProfile.role,
    identity: adminProfile.identity,
    avatar: adminProfile.avatar
  });
}

function saveAdminFromMember(member) {
  member = member || {};
  return saveAdminProfile({
    id: ADMIN_ID,
    name: member.name || member.displayName,
    avatar: member.avatar || DEFAULT_AVATAR,
    phone: member.phone || '',
    identity: ADMIN_IDENTITY,
    role: ADMIN_IDENTITY,
    gender: member.gender || '女',
    birthday: member.birthday || '1990-01-01'
  });
}

module.exports = {
  ADMIN_KEY: ADMIN_KEY,
  LEGACY_ADMIN_KEY: LEGACY_ADMIN_KEY,
  DEFAULT_AVATAR: DEFAULT_AVATAR,
  ADMIN_ID: ADMIN_ID,
  ADMIN_IDENTITY: ADMIN_IDENTITY,
  readAdminProfile: readAdminProfile,
  saveAdminProfile: saveAdminProfile,
  isSelfRelation: isSelfRelation,
  findAdminMemberIndex: findAdminMemberIndex,
  applyAdminToMember: applyAdminToMember,
  syncAdminToMembers: syncAdminToMembers,
  fillSelfForm: fillSelfForm,
  saveAdminFromMember: saveAdminFromMember
};
