function toast(title, icon) {
  wx.showToast({ title: title || '操作完成', icon: icon || 'none' });
}

function confirm(options) {
  options = options || {};
  return new Promise(function (resolve) {
    wx.showModal({
      title: options.title || '提示',
      content: options.content || '',
      confirmText: options.confirmText || '确定',
      cancelText: options.cancelText || '取消',
      showCancel: options.showCancel !== false,
      success: function (result) { resolve(!!result.confirm); },
      fail: function () { resolve(false); }
    });
  });
}

function withLoading(title, task) {
  wx.showLoading({ title: title || '加载中...', mask: true });
  return Promise.resolve().then(task).then(function (result) {
    wx.hideLoading();
    return result;
  }, function (error) {
    wx.hideLoading();
    throw error;
  });
}

function toggleSelection(values, value, max) {
  var next = Array.isArray(values) ? values.slice() : [];
  var index = next.indexOf(value);
  if (index >= 0) {
    next.splice(index, 1);
  } else if (!max || next.length < max) {
    next.push(value);
  }
  return next;
}

module.exports = {
  toast: toast,
  confirm: confirm,
  withLoading: withLoading,
  toggleSelection: toggleSelection
};
