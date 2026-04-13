const express = require('express');
const { ok } = require('../../common/response');
const { profiles, reports } = require('../../data/mock-db');

const router = express.Router();

router.get('/dashboard', (req, res) => {
  const profileId = Number(req.query.profileId || 1);
  const profile = profiles.find((item) => item.id === profileId);
  const profileReports = reports
    .filter((item) => item.profileId === profileId)
    .sort((a, b) => new Date(b.checkDate) - new Date(a.checkDate));
  const latestReport = profileReports[0] || null;

  res.json(
    ok({
      profile,
      latestReport,
      stats: latestReport
        ? {
            totalReports: profileReports.length,
            abnormalCount: latestReport.abnormalCount,
            betterCount: latestReport.indicators.filter((item) => item.trend.includes('变好')).length,
            reminders: latestReport.riskLevel === 'high' ? 2 : 1
          }
        : {
            totalReports: 0,
            abnormalCount: 0,
            betterCount: 0,
            reminders: 0
          },
      reminders: latestReport && latestReport.riskLevel === 'high'
        ? ['存在持续异常指标，建议安排复查', '请补充本年度复查报告']
        : ['最近一次体检已归档，建议继续维护家庭成员健康档案']
    })
  );
});

router.get('/yearly', (req, res) => {
  const profileId = Number(req.query.profileId || 1);
  const year = Number(req.query.year) || 2026;
  const report = reports.find((item) => item.profileId === profileId && item.reportYear === year) || null;

  res.json(
    ok({
      report,
      better: report ? report.indicators.filter((item) => item.trend.includes('变好')) : [],
      worse: report ? report.indicators.filter((item) => item.trend.includes('变坏')) : [],
      persistent: report ? report.indicators.filter((item) => item.trend.includes('持续异常')) : []
    })
  );
});

router.get('/trend', (req, res) => {
  const profileId = Number(req.query.profileId || 1);
  const indicatorName = req.query.indicatorName || '空腹血糖';

  const trend = reports
    .filter((item) => item.profileId === profileId)
    .sort((a, b) => new Date(a.checkDate) - new Date(b.checkDate))
    .map((report) => {
      const target = report.indicators.find((indicator) => indicator.name === indicatorName);
      return target
        ? {
            year: report.reportYear,
            value: target.value,
            unit: target.unit,
            trend: target.trend,
            status: target.status
          }
        : null;
    })
    .filter(Boolean);

  res.json(ok(trend));
});

module.exports = router;
