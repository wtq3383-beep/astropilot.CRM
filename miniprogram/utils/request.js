const { baseURL } = require('../config/env');

function request(options) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${baseURL}${options.url}`,
      method: options.method || 'GET',
      data: options.data || {},
      header: {
        'Content-Type': 'application/json',
        ...(options.header || {})
      },
      success(res) {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          const payload = res.data;
          if (payload && typeof payload === 'object' && Object.prototype.hasOwnProperty.call(payload, 'code')) {
            if (payload.code === 0) {
              resolve(payload.data);
              return;
            }

            reject(payload);
            return;
          }

          resolve(payload);
          return;
        }
        reject(res);
      },
      fail(error) {
        reject(error);
      }
    });
  });
}

module.exports = request;
