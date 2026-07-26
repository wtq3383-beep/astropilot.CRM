/* ============================================================
   userStorage — 管理员本人统一数据源
   首页 / 我的 / 家庭档案 同源互通
   ============================================================ */

var USER_KEY = 'kd_admin_user';
var LEGACY_KEYS = ['admin_profile', 'profile_admin_info'];

/* 默认值 */
var DEFAULTS = {
  avatar: '/assets/logo.png',
  name: '',
  relation: '本人',
  gender: '女',
  birthday: '1990-01-01',
  phone: '',
  smoking: 'never',
  drinking: 'never',
  riskTags: [],
  allergies: []
};

var SMOKING_MAP = { never: '不吸烟', occasionally: '偶尔吸', often: '经常吸' };
var DRINKING_MAP = { never: '不饮酒', occasionally: '偶尔饮', often: '经常饮' };

/* ---- 通用读写 ---- */

function read() {
  try { return wx.getStorageSync(USER_KEY) || {}; } catch (e) { return {}; }
}

function write(data) {
  try {
    wx.setStorageSync(USER_KEY, data);
    /* 同步写旧key兼容 */
    try {
      var legacy = {
        id: 'admin_self',
        name: data.name,
        avatar: data.avatar,
        phone: data.phone || '',
        identity: '家庭健康管理员',
        role: '家庭健康管理员',
        relation: '本人',
        gender: data.gender,
        birthday: data.birthday
      };
      wx.setStorageSync('admin_profile', legacy);
    } catch (e2) {}
  } catch (e) {}
}

/* 迁移旧数据 */
function migrate() {
  var current = read();
  if (current.name && current._migrated) return current;

  /* 尝试从旧key恢复 */
  for (var i = 0; i < LEGACY_KEYS.length; i++) {
    try {
      var old = wx.getStorageSync(LEGACY_KEYS[i]);
      if (old && old.name) {
        var merged = Object.assign({}, DEFAULTS, {
          avatar: old.avatar || DEFAULTS.avatar,
          name: old.name || '',
          gender: old.gender || DEFAULTS.gender,
          birthday: old.birthday || DEFAULTS.birthday,
          phone: old.phone || '',
          _migrated: true
        });
        write(merged);
        return merged;
      }
    } catch (e) {}
  }
  return current;
}

/* ---- 读取完整用户 ---- */

function getUser() {
  migrate();
  var data = read();
  return {
    avatar: data.avatar || DEFAULTS.avatar,
    name: data.name || '未设置',
    relation: '本人',
    gender: data.gender || DEFAULTS.gender,
    birthday: data.birthday || DEFAULTS.birthday,
    phone: data.phone || '',
    smoking: data.smoking || 'never',
    smokingLabel: SMOKING_MAP[data.smoking] || '不吸烟',
    drinking: data.drinking || 'never',
    drinkingLabel: DRINKING_MAP[data.drinking] || '不饮酒',
    riskTags: Array.isArray(data.riskTags) ? data.riskTags.slice() : [],
    allergies: Array.isArray(data.allergies) ? data.allergies.slice() : [],
    role: '家庭健康管理员',
    identity: '家庭健康管理员'
  };
}

/* ---- 保存用户 ---- */

function saveUser(payload) {
  var current = read();
  var merged = Object.assign({}, current, {
    avatar: payload.avatar !== undefined ? payload.avatar : current.avatar,
    name: payload.name !== undefined ? payload.name : current.name,
    gender: payload.gender !== undefined ? payload.gender : current.gender,
    birthday: payload.birthday !== undefined ? payload.birthday : current.birthday,
    phone: payload.phone !== undefined ? payload.phone : current.phone,
    smoking: payload.smoking !== undefined ? payload.smoking : current.smoking,
    drinking: payload.drinking !== undefined ? payload.drinking : current.drinking,
    riskTags: Array.isArray(payload.riskTags) ? payload.riskTags.slice() : (current.riskTags || []),
    allergies: Array.isArray(payload.allergies) ? payload.allergies.slice() : (current.allergies || []),
    _migrated: true
  });
  write(merged);
  return getUser();
}

/* ---- 获取表单初始值 ---- */

function getFormDefaults() {
  var u = getUser();
  return {
    avatar: u.avatar,
    name: u.name === '未设置' ? '' : u.name,
    relation: '本人',
    gender: u.gender,
    birthday: u.birthday,
    phone: u.phone,
    smoking: u.smoking,
    drinking: u.drinking,
    riskTags: u.riskTags,
    allergies: u.allergies
  };
}

/* ---- 同步到成员列表 ---- */

function syncToMembers(members) {
  members = Array.isArray(members) ? members.slice() : [];
  var u = getUser();
  var found = false;
  for (var i = 0; i < members.length; i++) {
    if (members[i].relation === '本人' || members[i].id === 'admin_self') {
      members[i] = Object.assign({}, members[i], {
        id: members[i].id || 'admin_self',
        name: u.name,
        displayName: u.name,
        avatar: u.avatar,
        relation: '本人',
        gender: u.gender,
        birthday: u.birthday,
        phone: u.phone,
        smoking: u.smoking,
        drinking: u.drinking,
        riskTags: u.riskTags,
        allergies: u.allergies,
        role: u.role,
        identity: u.identity
      });
      found = true;
      break;
    }
  }
  return { members: members, found: found };
}

module.exports = {
  DEFAULTS: DEFAULTS,
  getUser: getUser,
  saveUser: saveUser,
  getFormDefaults: getFormDefaults,
  syncToMembers: syncToMembers,
  SMOKING_MAP: SMOKING_MAP,
  DRINKING_MAP: DRINKING_MAP
};
