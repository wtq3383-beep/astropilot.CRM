const express = require('express');
const { ok } = require('../../common/response');

const router = express.Router();

router.post('/tasks', (req, res) => {
  res.json(
    ok({
      taskId: 9001,
      status: 'success',
      baseInfo: {
        profileName: '我自己',
        checkDate: '2026-04-07',
        hospital: '上海嘉衡体检中心'
      },
      indicators: [
        { id: 'ocr_1', name: '空腹血糖', value: '6.1', unit: 'mmol/L', range: '3.9-6.1', confidence: '92%' },
        { id: 'ocr_2', name: '总胆固醇', value: '5.0', unit: 'mmol/L', range: '0-5.2', confidence: '95%' },
        { id: 'ocr_3', name: '尿酸', value: '445', unit: 'umol/L', range: '208-428', confidence: '88%' }
      ]
    })
  );
});

router.get('/tasks/:id', (req, res) => {
  res.json(
    ok({
      taskId: Number(req.params.id),
      status: 'success',
      baseInfo: {
        profileName: '我自己',
        checkDate: '2026-04-07',
        hospital: '上海嘉衡体检中心'
      },
      indicators: [
        { id: 'ocr_1', name: '空腹血糖', value: '6.1', unit: 'mmol/L', range: '3.9-6.1', confidence: '92%' }
      ]
    })
  );
});

router.post('/tasks/:id/confirm', (req, res) => {
  res.json(
    ok({
      taskId: Number(req.params.id),
      saved: true,
      baseInfo: req.body.baseInfo,
      indicators: req.body.indicators
    }, 'ocr confirmed')
  );
});

module.exports = router;
