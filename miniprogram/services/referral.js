/* ============================================================
   推荐服务 — 邀请有礼 · 裂变逻辑
   康档管家变现系统
   ============================================================ */

var membership = require('./membership');

var REWARD_DAYS = {
  free: 7,
  monthly: 15,
  annual: 30
};

function getInviteCode() {
  try {
    var code = wx.getStorageSync('invite_code');
    if (!code) {
      code = 'KD' + Date.now().toString(36).toUpperCase();
      wx.setStorageSync('invite_code', code);
    }
    return code;
  } catch (e) {
    return 'KD' + Date.now().toString(36).toUpperCase();
  }
}

function getInviteRecord() {
  try {
    return wx.getStorageSync('invite_record') || [];
  } catch (e) {
    return [];
  }
}

function recordInvite(invitedOpenId) {
  var record = getInviteRecord();
  record.unshift({
    openId: invitedOpenId,
    time: new Date().toISOString(),
    rewarded: false
  });
  try {
    wx.setStorageSync('invite_record', record.slice(0, 50));
  } catch (e) {}
}

function claimReward(inviteIndex) {
  var record = getInviteRecord();
  if (!record[inviteIndex] || record[inviteIndex].rewarded) {
    return Promise.reject(new Error('奖励已领取或无效'));
  }

  record[inviteIndex].rewarded = true;
  try {
    wx.setStorageSync('invite_record', record);
  } catch (e) {}

  var level = membership.getLevel();
  var days = REWARD_DAYS[level] || REWARD_DAYS.free;

  extendMembership(days);

  return Promise.resolve({ days: days, level: level });
}

function extendMembership(days) {
  try {
    var expireAt = wx.getStorageSync('member_expire_at');
    var date = expireAt && new Date(expireAt) > new Date() ? new Date(expireAt) : new Date();
    date.setDate(date.getDate() + Number(days || 0));
    wx.setStorageSync('member_expire_at', date.toISOString());
    if (!membership.isVip()) membership.setLevel(membership.LEVEL_MONTHLY);
    return date.toISOString();
  } catch (e) { return ''; }
}

function acceptInviteCode(code) {
  if (!code) return { success: false };
  try {
    var accepted = wx.getStorageSync('accepted_invite_codes') || [];
    if (accepted.indexOf(code) >= 0) return { success: false, duplicate: true };
    accepted.push(code);
    wx.setStorageSync('accepted_invite_codes', accepted.slice(-20));
    extendMembership(7);
    return { success: true, days: 7 };
  } catch (e) {
    return { success: false };
  }
}

function getRewardDays() {
  var level = membership.getLevel();
  return REWARD_DAYS[level] || REWARD_DAYS.free;
}

function getUnclaimedCount() {
  return getInviteRecord().filter(function (r) { return !r.rewarded; }).length;
}

module.exports = {
  getInviteCode: getInviteCode,
  getInviteRecord: getInviteRecord,
  recordInvite: recordInvite,
  claimReward: claimReward,
  getRewardDays: getRewardDays,
  getUnclaimedCount: getUnclaimedCount
  ,
  acceptInviteCode: acceptInviteCode,
  extendMembership: extendMembership
};
