Component({
  properties: {
    iconText: {
      type: String,
      value: 'NT'
    },
    title: {
      type: String,
      value: ''
    },
    desc: {
      type: String,
      value: ''
    },
    actionText: {
      type: String,
      value: ''
    },
    actionType: {
      type: String,
      value: 'primary'
    }
  },
  methods: {
    onActionTap() {
      this.triggerEvent('action');
    }
  }
});
