/**
 * Thin wrappers around wx navigation APIs.
 *
 *   nav.to(url)       → wx.navigateTo
 *   nav.switch(url)   → wx.switchTab
 *   nav.back(delta)   → wx.navigateBack
 *   nav.redirect(url) → wx.redirectTo
 */

function run(method, options) {
  options = options || {};
  wx.showLoading({ title: options.title || '页面加载中', mask: true });
  wx[method]({
    url: options.url,
    success: function () {
      setTimeout(function () { wx.hideLoading(); }, 120);
    },
    fail: function (error) {
      wx.hideLoading();
      wx.showToast({ title: options.failText || '页面暂不可用', icon: 'none' });
      if (typeof options.fail === 'function') options.fail(error);
    }
  });
}

function to(url, options) {
  run('navigateTo', Object.assign({}, options, { url: url }));
}

function switchTab(url, options) {
  run('switchTab', Object.assign({}, options, { url: url }));
}

function back(delta) {
  wx.navigateBack({ delta: delta || 1 });
}

function redirect(url, options) {
  run('redirectTo', Object.assign({}, options, { url: url }));
}

module.exports = {
  to: to,
  switch: switchTab,
  back: back,
  redirect: redirect
};
