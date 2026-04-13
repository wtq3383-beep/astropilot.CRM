const express = require('express');
const { ok, fail } = require('../../common/response');
const { reports } = require('../../data/mock-db');

const router = express.Router();

router.get('/', (req, res) => {
  const { profileId } = req.query;
  const list = profileId ? reports.filter((item) => String(item.profileId) === String(profileId)) : reports;
  res.json(ok(list));
});

router.post('/', (req, res) => {
  const nextId = reports.length ? reports[reports.length - 1].id + 1 : 1;
  const report = {
    id: nextId,
    profileId: Number(req.body.profileId),
    reportYear: new Date(req.body.checkDate).getFullYear(),
    checkDate: req.body.checkDate,
    hospitalName: req.body.hospitalName,
    sourceType: req.body.sourceType || 'image',
    tags: req.body.tags || [],
    summary: '',
    abnormalCount: 0,
    riskLevel: 'low',
    indicators: []
  };

  reports.push(report);
  res.json(ok(report, 'created'));
});

router.get('/:id', (req, res) => {
  const report = reports.find((item) => String(item.id) === req.params.id);
  if (!report) {
    res.status(404).json(fail('report not found', 404));
    return;
  }

  res.json(ok(report));
});

router.put('/:id', (req, res) => {
  const report = reports.find((item) => String(item.id) === req.params.id);
  if (!report) {
    res.status(404).json(fail('report not found', 404));
    return;
  }

  Object.assign(report, req.body);
  res.json(ok(report, 'updated'));
});

router.delete('/:id', (req, res) => {
  const index = reports.findIndex((item) => String(item.id) === req.params.id);
  if (index === -1) {
    res.status(404).json(fail('report not found', 404));
    return;
  }

  const deleted = reports.splice(index, 1)[0];
  res.json(ok(deleted, 'deleted'));
});

module.exports = router;
