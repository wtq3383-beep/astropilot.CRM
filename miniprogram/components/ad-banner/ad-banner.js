var adService = require('../../services/ad');

Component({
  properties: {
    adId: {
      type: String,
      value: ''
    }
  },

  data: {
    visible: false,
    ad: {}
  },

  lifetimes: {
    attached: function () {
      var ads = adService.getBannerAds();
      if (ads.length > 0) {
        var ad = ads[0];
        this.setData({ visible: true, ad: ad });
        adService.trackAdImpression(ad.id);
      }
    }
  },

  methods: {
    onTap: function () {
      var ad = this.data.ad;
      adService.trackAdClick(ad.id);
      if (ad.link) {
        wx.navigateTo({
          url: ad.link,
          fail: function () {
            wx.showModal({
              title: ad.title,
              content: ad.desc + '\n\n由 ' + ad.sponsor + ' 提供',
              showCancel: false
            });
          }
        });
      }
    }
  }
});
