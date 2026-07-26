Component({
  properties: {
    tags: {
      type: Array,
      value: []
    },
    showAddBtn: {
      type: Boolean,
      value: true
    },
    addText: {
      type: String,
      value: '+ 更多'
    }
  },

  methods: {
    onToggle: function (e) {
      var name = e.currentTarget.dataset.name;
      this.triggerEvent('toggle', { name: name });
    },

    onAddCustom: function () {
      this.triggerEvent('addcustom');
    }
  }
});
