Component({
  properties: {
    visible: { type: Boolean, value: false },
    title: { type: String, value: '请选择操作' },
    actions: { type: Array, value: [] }
  },
  methods: {
    noop: function () {},
    onClose: function () {
      this.triggerEvent('close');
    },
    onAction: function (event) {
      this.triggerEvent('select', {
        key: event.currentTarget.dataset.key,
        index: event.currentTarget.dataset.index
      });
    }
  }
});
