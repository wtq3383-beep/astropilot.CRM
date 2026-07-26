/* ============================================================
   广告服务 — Banner广告管理
   康档管家变现系统
   ============================================================ */

var membership = require('./membership');

var MOCK_ADS = [
  {
    id: 'ad_001',
    type: 'banner',
    image: '',
    title: '家庭健康体检套餐',
    desc: '三甲医院 · 全面筛查 · 限时优惠',
    link: '/pages/ad/health-check',
    sponsor: '合作医疗机构'
  },
  {
    id: 'ad_002',
    type: 'banner',
    image: '',
    title: '华为健康手环',
    desc: '24h心率血压监测 · 健康数据同步',
    link: '/pages/ad/device',
    sponsor: '品牌合作'
  }
];

function isAdEnabled() {
  return !membership.can('adFree');
}

function getBannerAds() {
  if (!isAdEnabled()) return [];
  return MOCK_ADS;
}

function trackAdClick(adId) {
  try {
    var clicks = wx.getStorageSync('ad_clicks') || {};
    clicks[adId] = (clicks[adId] || 0) + 1;
    wx.setStorageSync('ad_clicks', clicks);
  } catch (e) {}
}

function trackAdImpression(adId) {
  try {
    var imps = wx.getStorageSync('ad_impressions') || {};
    imps[adId] = (imps[adId] || 0) + 1;
    wx.setStorageSync('ad_impressions', imps);
  } catch (e) {}
}

module.exports = {
  isAdEnabled: isAdEnabled,
  getBannerAds: getBannerAds,
  trackAdClick: trackAdClick,
  trackAdImpression: trackAdImpression
};
