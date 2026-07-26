/**
 * 本地持久化统一入口。
 * 页面和业务工具通过这里读写，避免异常或脏数据造成页面白屏。
 */
function get(key, fallback) {
  try {
    var value = wx.getStorageSync(key);
    return value === undefined || value === null || value === '' ? fallback : value;
  } catch (error) {
    return fallback;
  }
}

function set(key, value) {
  try {
    wx.setStorageSync(key, value);
    return true;
  } catch (error) {
    return false;
  }
}

function remove(key) {
  try {
    wx.removeStorageSync(key);
    return true;
  } catch (error) {
    return false;
  }
}

function getArray(key) {
  var value = get(key, []);
  return Array.isArray(value) ? value : [];
}

function getObject(key) {
  var value = get(key, {});
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

module.exports = {
  get: get,
  set: set,
  remove: remove,
  getArray: getArray,
  getObject: getObject
};
