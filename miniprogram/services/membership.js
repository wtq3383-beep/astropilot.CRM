/* ============================================================
   会员服务 — 权限判断 · 分层管理
   康档管家变现系统
   ============================================================ */

var LEVEL_FREE = 'free';
var LEVEL_MONTHLY = 'monthly';
var LEVEL_ANNUAL = 'annual';

var PLANS = {
  monthly: {
    id: 'monthly',
    name: '月度会员',
    price: 19.9,
    originalPrice: 29.9,
    unit: '月',
    level: LEVEL_MONTHLY,
    features: [
      'OCR批量识别 · 每日50份',
      '云端存储 · 5GB空间',
      'PDF报告导出',
      'AI解读 · 每日10次',
      '跨设备同步',
      '自动屏蔽广告'
    ],
    color: '#0f4088'
  },
  annual: {
    id: 'annual',
    name: '年度会员',
    price: 168,
    originalPrice: 358.8,
    unit: '年',
    level: LEVEL_ANNUAL,
    features: [
      'OCR批量识别 · 无限制',
      '云端存储 · 50GB空间',
      'PDF报告导出 · 无限制',
      'AI解读 · 无限制',
      '跨设备同步',
      '自动屏蔽广告',
      '慢病季度随访包',
      '企业团队管理入口'
    ],
    color: '#0f4088',
    badge: '最划算'
  },
  annual_group: {
    id: 'annual_group',
    name: '年度会员（3人拼团）',
    price: 118,
    originalPrice: 168,
    unit: '年',
    level: LEVEL_ANNUAL,
    features: ['年度会员全部权益', '成团后生效'],
    color: '#6b3fa0'
  }
};

var ADDONS = {
  ocr_pack: { id: 'ocr_pack', name: 'OCR 批量识别包', price: 6.9, type: 'addon', grant: { ocrBatch: 30 } },
  ai_pack: { id: 'ai_pack', name: 'AI 深度报告解读包', price: 9.9, type: 'addon', grant: { aiAnalysis: 10 } },
  trend_pack: { id: 'trend_pack', name: '长期趋势分析包', price: 12.9, type: 'addon', grant: { trendPackage: true } },
  chronic_pack: { id: 'chronic_pack', name: '慢病长期随访包', price: 39.9, type: 'addon', grant: { chronicPackage: true } }
};

var PERMISSIONS = {
  ocrBatch: { free: 3, monthly: 50, annual: Infinity },
  cloudStorage: { free: false, monthly: true, annual: true },
  pdfExport: { free: true, monthly: true, annual: true },
  aiAnalysis: { free: 0, monthly: 10, annual: Infinity },
  crossSync: { free: false, monthly: true, annual: true },
  adFree: { free: false, monthly: true, annual: true },
  chronicPackage: { free: false, monthly: false, annual: true },
  enterprise: { free: false, monthly: false, annual: true }
};

function getPlan(planId) {
  return PLANS[planId] || ADDONS[planId] || null;
}

function getAllPlans() {
  return [PLANS.monthly, PLANS.annual];
}

function getLevel() {
  try {
    return wx.getStorageSync('member_level') || LEVEL_FREE;
  } catch (e) {
    return LEVEL_FREE;
  }
}

function setLevel(level) {
  try {
    wx.setStorageSync('member_level', level);
  } catch (e) {}
  var app = getApp();
  if (app) {
    app.globalData.memberLevel = level;
  }
}

function isVip() {
  var level = getLevel();
  return level === LEVEL_MONTHLY || level === LEVEL_ANNUAL;
}

function getLevelName() {
  var map = { free: '免费版', monthly: '月度会员', annual: '年度会员' };
  return map[getLevel()] || '免费版';
}

function can(permissionKey) {
  var level = getLevel();
  var entitlements = getEntitlements();
  if (entitlements[permissionKey] === true || Number(entitlements[permissionKey] || 0) > 0) return true;
  var perm = PERMISSIONS[permissionKey];
  if (!perm) return true;
  var limit = perm[level];
  if (limit === undefined) return false;
  return limit !== false && limit !== 0;
}

function getEntitlements() {
  try { return wx.getStorageSync('member_entitlements') || {}; } catch (e) { return {}; }
}

function grantProduct(productId) {
  var product = ADDONS[productId];
  if (!product) return false;
  var data = getEntitlements();
  Object.keys(product.grant).forEach(function (key) {
    var value = product.grant[key];
    data[key] = value === true ? true : Number(data[key] || 0) + Number(value || 0);
  });
  try { wx.setStorageSync('member_entitlements', data); } catch (e) {}
  return true;
}

function consumeEntitlement(permissionKey, count) {
  var data = getEntitlements();
  if (data[permissionKey] === true) return true;
  count = Number(count || 1);
  if (Number(data[permissionKey] || 0) < count) return false;
  data[permissionKey] -= count;
  try { wx.setStorageSync('member_entitlements', data); } catch (e) {}
  return true;
}

function getAddons() {
  return [ADDONS.ocr_pack, ADDONS.ai_pack, ADDONS.trend_pack, ADDONS.chronic_pack];
}

function getLimit(permissionKey) {
  var level = getLevel();
  var perm = PERMISSIONS[permissionKey];
  if (!perm) return Infinity;
  var limit = perm[level];
  if (limit === false || limit === 0) return 0;
  if (limit === true) return Infinity;
  return limit;
}

function getUsage(permissionKey) {
  try {
    var key = 'usage_' + permissionKey;
    var today = new Date().toISOString().slice(0, 10);
    var data = wx.getStorageSync(key) || {};
    if (data.date !== today) return 0;
    return data.count || 0;
  } catch (e) {
    return 0;
  }
}

function incrementUsage(permissionKey) {
  try {
    var key = 'usage_' + permissionKey;
    var today = new Date().toISOString().slice(0, 10);
    var data = wx.getStorageSync(key) || {};
    if (data.date !== today) {
      data = { date: today, count: 1 };
    } else {
      data.count = (data.count || 0) + 1;
    }
    wx.setStorageSync(key, data);
  } catch (e) {}
}

function checkAndAlert(permissionKey, featureName) {
  if (can(permissionKey)) {
    var limit = getLimit(permissionKey);
    var usage = getUsage(permissionKey);
    if (limit === Infinity || usage < limit) return true;
    wx.showModal({
      title: '今日次数已用完',
      content: featureName + '今日限额' + limit + '次，升级会员解锁不限次数。',
      confirmText: '升级会员',
      success: function (res) {
        if (res.confirm) {
          wx.navigateTo({ url: '/pages/member/index' });
        }
      }
    });
    return false;
  }
  wx.showModal({
    title: '会员专属功能',
    content: featureName + '为会员专属功能，升级后即可使用。',
    confirmText: '升级会员',
    success: function (res) {
      if (res.confirm) {
        wx.navigateTo({ url: '/pages/member/index' });
      }
    }
  });
  return false;
}

function getMemberExpireText() {
  var level = getLevel();
  if (level === LEVEL_FREE) return '免费版 · 基础功能';
  try {
    var expireAt = wx.getStorageSync('member_expire_at');
    if (expireAt) {
      var d = new Date(expireAt);
      var now = new Date();
      var days = Math.ceil((d - now) / (1000 * 60 * 60 * 24));
      if (days <= 0) return '已过期';
      if (days <= 3) return '剩余 ' + days + ' 天';
      return '有效期至 ' + (d.getMonth() + 1) + '月' + d.getDate() + '日';
    }
  } catch (e) {}
  return getLevelName();
}

module.exports = {
  LEVEL_FREE: LEVEL_FREE,
  LEVEL_MONTHLY: LEVEL_MONTHLY,
  LEVEL_ANNUAL: LEVEL_ANNUAL,
  PLANS: PLANS,
  ADDONS: ADDONS,
  getPlan: getPlan,
  getAllPlans: getAllPlans,
  getAddons: getAddons,
  getEntitlements: getEntitlements,
  grantProduct: grantProduct,
  consumeEntitlement: consumeEntitlement,
  getLevel: getLevel,
  setLevel: setLevel,
  isVip: isVip,
  getLevelName: getLevelName,
  can: can,
  getLimit: getLimit,
  getUsage: getUsage,
  incrementUsage: incrementUsage,
  checkAndAlert: checkAndAlert,
  getMemberExpireText: getMemberExpireText
};
