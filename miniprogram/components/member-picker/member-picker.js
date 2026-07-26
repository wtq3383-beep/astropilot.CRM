Component({
  properties: {
    members: { type: Array, value: [] },
    selectedId: { type: String, value: '' }
  },

  data: {
    open: false,
    selected: { id: '', name: '请选择', relation: '', initial: '?', avatar: '' }
  },

  observers: {
    'members, selectedId': function (members, selectedId) {
      var sel = { id: '', name: '请选择', relation: '', initial: '?', avatar: '' };
      for (var i = 0; i < (members || []).length; i++) {
        var m = members[i];
        if (String(m.id) === String(selectedId || '')) {
          sel = {
            id: m.id,
            name: m.displayName || m.name || '',
            relation: m.relation || '',
            initial: (m.displayName || m.name || '?').slice(0, 1),
            avatar: m.avatar || ''
          };
          break;
        }
      }
      this.setData({ selected: sel });
    }
  },

  methods: {
    onOpen: function () { this.setData({ open: true }); },
    onClose: function () { this.setData({ open: false }); },
    noop: function () {},

    onSelect: function (e) {
      var id = e.currentTarget.dataset.id;
      var idx = e.currentTarget.dataset.index;
      this.setData({ open: false });
      this.triggerEvent('change', { memberId: id, index: idx });
    }
  }
});
