var storage = require('./storage');

var ROLE_OWNER = 'owner';
var ROLE_CO_ADMIN = 'co_admin';
var ROLE_MEMBER = 'member';
var CURRENT_ROLE_KEY = 'kd_current_family_role';
var FAMILY_ID_KEY = 'kd_family_id';

var ROLE_LABELS = {};
ROLE_LABELS[ROLE_OWNER] = '家庭健康管理员';
ROLE_LABELS[ROLE_CO_ADMIN] = '协同管理员';
ROLE_LABELS[ROLE_MEMBER] = '家庭成员';

var CAPABILITIES = {
  inviteCoAdmin: [ROLE_OWNER],
  manageMembers: [ROLE_OWNER, ROLE_CO_ADMIN],
  unbindMembers: [ROLE_OWNER],
  useOcr: [ROLE_OWNER, ROLE_CO_ADMIN],
  exportReports: [ROLE_OWNER, ROLE_CO_ADMIN],
  batchExport: [ROLE_OWNER]
};

function normalizeRole(role) {
  if (role === ROLE_OWNER || role === ROLE_CO_ADMIN || role === ROLE_MEMBER) return role;
  if (role === '协同管理员') return ROLE_CO_ADMIN;
  if (role === '普通成员' || role === '家庭成员') return ROLE_MEMBER;
  return ROLE_OWNER;
}

function getCurrentRole() {
  return normalizeRole(storage.get(CURRENT_ROLE_KEY, ROLE_OWNER));
}

function setCurrentRole(role) {
  role = normalizeRole(role);
  storage.set(CURRENT_ROLE_KEY, role);
  return role;
}

function getRoleLabel(role) {
  return ROLE_LABELS[normalizeRole(role)];
}

function can(capability) {
  var allowed = CAPABILITIES[capability] || [];
  return allowed.indexOf(getCurrentRole()) >= 0;
}

function getFamilyId() {
  var familyId = storage.get(FAMILY_ID_KEY, '');
  if (!familyId) {
    familyId = 'family_' + Date.now().toString(36);
    storage.set(FAMILY_ID_KEY, familyId);
  }
  return familyId;
}

function createCoAdminInvite() {
  var payload = {
    familyId: getFamilyId(),
    role: ROLE_CO_ADMIN,
    expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000
  };
  return encodeURIComponent(JSON.stringify(payload));
}

function acceptInvite(token) {
  try {
    var payload = JSON.parse(decodeURIComponent(token || ''));
    if (!payload.familyId || payload.role !== ROLE_CO_ADMIN || Number(payload.expiresAt) < Date.now()) {
      return { success: false, message: '邀请已失效，请联系主管理员重新发送' };
    }
    storage.set(FAMILY_ID_KEY, payload.familyId);
    setCurrentRole(ROLE_CO_ADMIN);
    storage.set('kd_pending_role_notice', '你已成为该家庭的协同管理员');
    return { success: true, role: ROLE_CO_ADMIN };
  } catch (error) {
    return { success: false, message: '邀请链接无效' };
  }
}

function decorateMember(member) {
  member = member || {};
  var role = normalizeRole(member.roleKey || (member.id === 'admin_self' ? ROLE_OWNER : ROLE_MEMBER));
  return Object.assign({}, member, {
    roleKey: role,
    roleLabel: getRoleLabel(role),
    isManager: role === ROLE_OWNER || role === ROLE_CO_ADMIN
  });
}

module.exports = {
  ROLE_OWNER: ROLE_OWNER,
  ROLE_CO_ADMIN: ROLE_CO_ADMIN,
  ROLE_MEMBER: ROLE_MEMBER,
  getCurrentRole: getCurrentRole,
  setCurrentRole: setCurrentRole,
  getRoleLabel: getRoleLabel,
  can: can,
  getFamilyId: getFamilyId,
  createCoAdminInvite: createCoAdminInvite,
  acceptInvite: acceptInvite,
  decorateMember: decorateMember
};
