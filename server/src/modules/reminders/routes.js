const express = require('express');
const { ok, fail } = require('../../common/response');

const router = express.Router();

const reminders = [
  {
    id: 1,
    userId: 1,
    profileId: 1,
    reminderType: 'annual_check',
    title: '康档管家提醒你按时体检',
    content: '距离你上次体检已接近一年，建议尽快安排下一次体检。',
    dueAt: '2026-04-20 09:00:00',
    isRead: false
  },
  {
    id: 2,
    userId: 1,
    profileId: 2,
    reminderType: 'persistent_abnormal',
    title: '康档管家提醒你关注持续异常指标',
    content: '家人存在持续异常指标，建议查看趋势变化并安排复查。',
    dueAt: '2026-04-12 09:00:00',
    isRead: false
  }
];

router.get('/', (req, res) => {
  res.json(ok(reminders));
});

router.put('/:id/read', (req, res) => {
  const reminder = reminders.find((item) => String(item.id) === req.params.id);
  if (!reminder) {
    res.status(404).json(fail('reminder not found', 404));
    return;
  }

  reminder.isRead = true;
  res.json(ok(reminder, 'updated'));
});

module.exports = router;
