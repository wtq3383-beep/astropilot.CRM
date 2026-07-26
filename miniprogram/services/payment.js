/* ============================================================
   支付服务 — 微信支付封装
   康档管家变现系统
   ============================================================ */

var membership = require('./membership');
var env = require('../config/env');

var ORDER_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  CANCELLED: 'cancelled'
};

function createOrder(planId) {
  var plan = membership.getPlan(planId);
  if (!plan) return Promise.reject(new Error('无效的会员方案'));

  var orderId = 'KD' + Date.now() + Math.random().toString(36).slice(2, 8);
  var order = {
    orderId: orderId,
    planId: planId,
    planName: plan.name,
    amount: plan.price,
    status: ORDER_STATUS.PENDING,
    createdAt: new Date().toISOString()
  };

  try {
    var orders = wx.getStorageSync('member_orders') || [];
    orders.unshift(order);
    wx.setStorageSync('member_orders', orders.slice(0, 20));
  } catch (e) {}

  return Promise.resolve(order);
}

function requestPayment(order) {
  return new Promise(function (resolve, reject) {
    if (!env.paymentCreateURL) {
      reject(new Error('支付服务尚未配置，请联系管理员'));
      return;
    }
    wx.request({
      url: env.paymentCreateURL,
      method: 'POST',
      data: { orderId: order.orderId, productId: order.planId },
      success: function (response) {
        var params = response.data && (response.data.payment || response.data.data);
        if (!params || !params.timeStamp || !params.nonceStr || !params.package || !params.paySign) {
          reject(new Error('支付参数无效'));
          return;
        }
        wx.requestPayment({
          timeStamp: String(params.timeStamp),
          nonceStr: params.nonceStr,
          package: params.package,
          signType: params.signType || 'RSA',
          paySign: params.paySign,
          success: function () {
            order.status = ORDER_STATUS.PAID;
            updateOrderStatus(order.orderId, ORDER_STATUS.PAID);
            activatePurchase(order.planId);
            resolve(order);
          },
          fail: function (error) {
            updateOrderStatus(order.orderId, ORDER_STATUS.CANCELLED);
            reject(new Error(error && error.errMsg && error.errMsg.indexOf('cancel') >= 0 ? '用户取消支付' : '微信支付失败'));
          }
        });
      },
      fail: function () { reject(new Error('无法创建支付订单')); }
    });
  });
}

function activatePurchase(productId) {
  var product = membership.getPlan(productId);
  if (product && product.type === 'addon') {
    membership.grantProduct(productId);
    return;
  }
  activateMembership(productId);
}

function activateMembership(planId) {
  var plan = membership.getPlan(planId);
  if (!plan) return;

  membership.setLevel(plan.level);

  var duration = plan.level === membership.LEVEL_ANNUAL ? 365 : 30;
  var expireAt = new Date();
  expireAt.setDate(expireAt.getDate() + duration);
  try {
    wx.setStorageSync('member_expire_at', expireAt.toISOString());
  } catch (e) {}

  var app = getApp();
  if (app) {
    app.globalData.memberExpireAt = expireAt.toISOString();
    app.globalData.memberLevel = plan.level;
  }
}

function updateOrderStatus(orderId, status) {
  try {
    var orders = wx.getStorageSync('member_orders') || [];
    for (var i = 0; i < orders.length; i++) {
      if (orders[i].orderId === orderId) {
        orders[i].status = status;
        break;
      }
    }
    wx.setStorageSync('member_orders', orders);
  } catch (e) {}
}

function getOrderHistory() {
  try {
    return wx.getStorageSync('member_orders') || [];
  } catch (e) {
    return [];
  }
}

function pay(planId) {
  return createOrder(planId).then(function (order) {
    return requestPayment(order);
  });
}

module.exports = {
  ORDER_STATUS: ORDER_STATUS,
  createOrder: createOrder,
  requestPayment: requestPayment,
  activateMembership: activateMembership,
  activatePurchase: activatePurchase,
  getOrderHistory: getOrderHistory,
  pay: pay
};
