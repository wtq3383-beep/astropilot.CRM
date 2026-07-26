/* ============================================================
   云端存储服务 — 跨设备数据同步
   康档管家变现系统
   ============================================================ */

var membership = require('./membership');
var env = require('../config/env');

var SYNC_KEYS = [
  'members',
  'family_profiles',
  'local_reports',
  'review_plans',
  'kd_admin_user',
  'admin_profile',
  'active_family_profile_id',
  'member_level',
  'member_expire_at',
  'elderMode'
];

function isCloudAvailable() {
  return membership.can('cloudStorage');
}

function syncToCloud() {
  if (!isCloudAvailable()) return Promise.reject(new Error('云端存储需要会员权限'));
  if (!env.cloudSyncURL) return Promise.reject(new Error('云同步服务尚未配置'));
  return new Promise(function (resolve, reject) {
    var data = {};
    SYNC_KEYS.forEach(function (key) {
      try {
        data[key] = wx.getStorageSync(key);
      } catch (e) {
        data[key] = null;
      }
    });

    wx.request({
      url: env.cloudSyncURL + '/backup',
      method: 'POST',
      data: { payload: data },
      success: function (response) {
        var syncedAt = response.data && response.data.syncedAt || new Date().toISOString();
        try { wx.setStorageSync('_cloud_last_sync', syncedAt); } catch (e) {}
        resolve({ syncedAt: syncedAt, keys: SYNC_KEYS.length });
      },
      fail: function () { reject(new Error('云端备份失败，请检查网络')); }
    });
  });
}

function restoreFromCloud() {
  if (!isCloudAvailable()) return Promise.reject(new Error('云端存储需要会员权限'));
  if (!env.cloudSyncURL) return Promise.reject(new Error('云同步服务尚未配置'));
  return new Promise(function (resolve, reject) {
    wx.request({
      url: env.cloudSyncURL + '/restore',
      method: 'GET',
      success: function (response) {
        var payload = response.data && response.data.payload;
        if (!payload) { reject(new Error('暂无可恢复的云端备份')); return; }
        SYNC_KEYS.forEach(function (key) {
          if (payload[key] !== undefined) {
            try { wx.setStorageSync(key, payload[key]); } catch (e) {}
          }
        });
        resolve({ restored: true, keys: SYNC_KEYS.length });
      },
      fail: function () { reject(new Error('云端恢复失败，请检查网络')); }
    });
  });
}

function getLastSyncTime() {
  try {
    return wx.getStorageSync('_cloud_last_sync') || null;
  } catch (e) {
    return null;
  }
}

function formatSyncTime(timeStr) {
  if (!timeStr) return '从未同步';
  var d = new Date(timeStr);
  return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' +
    String(d.getHours()).padStart(2, '0') + ':' +
    String(d.getMinutes()).padStart(2, '0');
}

module.exports = {
  isCloudAvailable: isCloudAvailable,
  syncToCloud: syncToCloud,
  restoreFromCloud: restoreFromCloud,
  getLastSyncTime: getLastSyncTime,
  formatSyncTime: formatSyncTime
};
