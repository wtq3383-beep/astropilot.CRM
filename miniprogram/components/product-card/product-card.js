Component({
  properties: {
    product: {
      type: Object,
      value: {}
    }
  },

  methods: {
    onTap: function () {
      var product = this.data.product;
      if (product.link) {
        wx.navigateTo({
          url: product.link,
          fail: function () {
            wx.showModal({
              title: product.title,
              content: product.desc + '\n\n由 ' + product.source + ' 提供',
              showCancel: false
            });
          }
        });
      }
      this.triggerEvent('click', { product: product });
    }
  }
});
