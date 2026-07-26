Component({
  properties: {
    plan: {
      type: Object,
      value: {}
    },
    highlighted: {
      type: Boolean,
      value: false
    }
  },

  methods: {
    onSelect: function () {
      this.triggerEvent('select', { plan: this.data.plan });
    }
  }
});
