const express = require('express');
const { ok, fail } = require('../../common/response');
const { profiles, reports } = require('../../data/mock-db');

const router = express.Router();

router.get('/', (req, res) => {
  res.json(ok(profiles));
});

router.post('/', (req, res) => {
  const nextId = profiles.length ? profiles[profiles.length - 1].id + 1 : 1;
  const profile = {
    id: nextId,
    profileType: req.body.profileType || 'family_member',
    displayName: req.body.displayName,
    relation: req.body.relation,
    gender: req.body.gender || 'unknown',
    birthday: req.body.birthday || null
  };

  profiles.push(profile);
  res.json(ok(profile, 'created'));
});

router.put('/:id', (req, res) => {
  const profile = profiles.find((item) => String(item.id) === req.params.id);
  if (!profile) {
    res.status(404).json(fail('profile not found', 404));
    return;
  }

  Object.assign(profile, req.body);
  res.json(ok(profile, 'updated'));
});

router.delete('/:id', (req, res) => {
  const profileId = Number(req.params.id);
  const hasReports = reports.some((item) => item.profileId === profileId);

  if (hasReports) {
    res.status(400).json(fail('当前档案下存在报告，暂不允许直接删除', 400));
    return;
  }

  const index = profiles.findIndex((item) => item.id === profileId);
  if (index === -1) {
    res.status(404).json(fail('profile not found', 404));
    return;
  }

  const deleted = profiles.splice(index, 1)[0];
  res.json(ok(deleted, 'deleted'));
});

module.exports = router;
