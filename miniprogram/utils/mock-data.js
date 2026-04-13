const profiles = [
  {
    id: 'p_self',
    name: '我自己',
    relation: '本人',
    age: 31,
    gender: '男',
    latestCheckDate: '2026-03-18'
  },
  {
    id: 'p_mother',
    name: '王秀兰',
    relation: '母亲',
    age: 58,
    gender: '女',
    latestCheckDate: '2025-11-02'
  }
];

const reports = [
  {
    id: 'r_2026_self',
    profileId: 'p_self',
    year: 2026,
    checkDate: '2026-03-18',
    hospital: '上海嘉衡体检中心',
    riskLevel: 'medium',
    tags: ['年度体检', 'OCR已校对'],
    summary: '本次存在 3 项异常，血脂较去年改善，空腹血糖略有上升。',
    abnormalCount: 3,
    betterCount: 2,
    worseCount: 1,
    stableCount: 5,
    indicators: [
      { name: '空腹血糖', value: '6.2', unit: 'mmol/L', range: '3.9-6.1', status: 'high', trend: '轻微变坏' },
      { name: '总胆固醇', value: '5.1', unit: 'mmol/L', range: '0-5.2', status: 'normal', trend: '明显变好' },
      { name: '低密度脂蛋白', value: '3.2', unit: 'mmol/L', range: '0-3.4', status: 'normal', trend: '轻微变好' },
      { name: '尿酸', value: '458', unit: 'umol/L', range: '208-428', status: 'high', trend: '持续异常' },
      { name: 'BMI', value: '25.4', unit: '', range: '18.5-23.9', status: 'high', trend: '稳定' }
    ]
  },
  {
    id: 'r_2025_self',
    profileId: 'p_self',
    year: 2025,
    checkDate: '2025-03-22',
    hospital: '上海嘉衡体检中心',
    riskLevel: 'medium',
    tags: ['年度体检'],
    summary: '血脂和尿酸偏高，建议控制饮食并保持运动。',
    abnormalCount: 4,
    betterCount: 0,
    worseCount: 0,
    stableCount: 0,
    indicators: [
      { name: '空腹血糖', value: '5.8', unit: 'mmol/L', range: '3.9-6.1', status: 'normal', trend: '首次记录' },
      { name: '总胆固醇', value: '5.7', unit: 'mmol/L', range: '0-5.2', status: 'high', trend: '首次记录' },
      { name: '低密度脂蛋白', value: '3.5', unit: 'mmol/L', range: '0-3.4', status: 'high', trend: '首次记录' },
      { name: '尿酸', value: '472', unit: 'umol/L', range: '208-428', status: 'high', trend: '首次记录' },
      { name: 'BMI', value: '25.2', unit: '', range: '18.5-23.9', status: 'high', trend: '首次记录' }
    ]
  },
  {
    id: 'r_2025_mother',
    profileId: 'p_mother',
    year: 2025,
    checkDate: '2025-11-02',
    hospital: '杭州康宁健康中心',
    riskLevel: 'high',
    tags: ['复查', '手动录入'],
    summary: '血压与空腹血糖持续异常，建议按时复查。',
    abnormalCount: 4,
    betterCount: 1,
    worseCount: 2,
    stableCount: 2,
    indicators: [
      { name: '收缩压', value: '146', unit: 'mmHg', range: '90-140', status: 'high', trend: '持续异常' },
      { name: '舒张压', value: '92', unit: 'mmHg', range: '60-90', status: 'high', trend: '持续异常' },
      { name: '空腹血糖', value: '6.8', unit: 'mmol/L', range: '3.9-6.1', status: 'high', trend: '轻微变坏' },
      { name: '高密度脂蛋白', value: '1.5', unit: 'mmol/L', range: '1.0-1.6', status: 'normal', trend: '轻微变好' }
    ]
  }
];

function getProfileById(profileId) {
  return profiles.find((item) => item.id === profileId) || profiles[0];
}

function calculateAge(birthday) {
  if (!birthday) return 0;
  const today = new Date('2026-04-07');
  const birth = new Date(birthday);
  let age = today.getFullYear() - birth.getFullYear();
  const hasHadBirthday =
    today.getMonth() > birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() >= birth.getDate());
  if (!hasHadBirthday) age -= 1;
  return age;
}

function getProfileReportMeta(profileId) {
  const profileReports = getReportsByProfileId(profileId);
  return {
    latestCheckDate: profileReports[0] ? profileReports[0].checkDate : '暂无报告',
    reportCount: profileReports.length
  };
}

function getProfilesWithMeta() {
  return profiles.map((item) => ({
    ...item,
    displayName: item.displayName || item.name,
    name: item.name || item.displayName,
    age: item.age || calculateAge(item.birthday),
    ...getProfileReportMeta(item.id)
  }));
}

function getReportsByProfileId(profileId) {
  return reports
    .filter((item) => item.profileId === profileId)
    .sort((a, b) => new Date(b.checkDate) - new Date(a.checkDate));
}

function getReportById(reportId) {
  return reports.find((item) => item.id === reportId);
}

function getLatestReport(profileId) {
  return getReportsByProfileId(profileId)[0] || null;
}

function getDashboard(profileId) {
  const latestReport = getLatestReport(profileId);
  const profile = getProfileById(profileId);

  if (!latestReport) {
    return {
      profile,
      latestReport: null,
      stats: {
        totalReports: 0,
        abnormalCount: 0,
        betterCount: 0,
        reminders: 0
      },
      reminders: []
    };
  }

  return {
    profile,
    latestReport,
    stats: {
      totalReports: getReportsByProfileId(profileId).length,
      abnormalCount: latestReport.abnormalCount,
      betterCount: latestReport.betterCount,
      reminders: latestReport.riskLevel === 'high' ? 2 : 1
    },
    reminders: latestReport.riskLevel === 'high'
      ? ['存在持续异常指标，建议安排复查', 'OCR 校对已完成，可导出年度摘要']
      : ['最近一次体检已归档，建议补充家庭成员报告']
  };
}

function getTrendByIndicator(profileId, indicatorName) {
  return getReportsByProfileId(profileId)
    .slice()
    .reverse()
    .map((report) => {
      const target = report.indicators.find((item) => item.name === indicatorName);
      return target
        ? {
            year: report.year,
            value: target.value,
            unit: target.unit,
            status: target.status,
            trend: target.trend
          }
        : null;
    })
    .filter(Boolean);
}

function getAvailableYears(profileId) {
  return Array.from(new Set(
    getReportsByProfileId(profileId).map((item) => item.year)
  )).sort((a, b) => b - a);
}

function getYearlyAnalysis(profileId, year) {
  const report = getReportsByProfileId(profileId).find((item) => item.year === year) || null;

  if (!report) {
    return {
      year,
      report: null,
      stats: {
        totalReports: 0,
        abnormalCount: 0,
        betterCount: 0,
        worseCount: 0,
        persistentCount: 0,
        riskLevel: 'low'
      },
      better: [],
      worse: [],
      stable: [],
      persistent: [],
      suggestions: []
    };
  }

  const better = report.indicators.filter((item) => item.trend.indexOf('变好') !== -1);
  const worse = report.indicators.filter((item) => item.trend.indexOf('变坏') !== -1);
  const persistent = report.indicators.filter((item) => item.trend.indexOf('持续异常') !== -1);
  const stable = report.indicators.filter((item) => (
    item.trend.indexOf('变好') === -1 &&
    item.trend.indexOf('变坏') === -1 &&
    item.trend.indexOf('持续异常') === -1
  ));

  return {
    year,
    report,
    stats: {
      totalReports: 1,
      abnormalCount: report.abnormalCount,
      betterCount: better.length,
      worseCount: worse.length,
      persistentCount: persistent.length,
      riskLevel: report.riskLevel
    },
    better,
    worse,
    stable,
    persistent,
    suggestions: persistent.length
      ? ['存在持续异常指标，建议优先安排复查', '分析结果仅供健康管理参考，不作为诊断依据']
      : ['本年度未见持续异常项，建议继续保持年度体检', '分析结果仅供健康管理参考，不作为诊断依据']
  };
}

function createProfile(payload) {
  const nextId = `p_${Date.now()}`;
  const profile = {
    id: nextId,
    name: payload.displayName,
    displayName: payload.displayName,
    relation: payload.relation,
    gender: payload.gender,
    birthday: payload.birthday,
    age: calculateAge(payload.birthday)
  };

  profiles.push(profile);
  return {
    ...profile,
    latestCheckDate: '暂无报告',
    reportCount: 0
  };
}

function updateProfile(profileId, payload) {
  const profile = profiles.find((item) => item.id === profileId);
  if (!profile) return null;

  profile.name = payload.displayName || profile.name;
  profile.displayName = payload.displayName || profile.displayName || profile.name;
  profile.relation = payload.relation || profile.relation;
  profile.gender = payload.gender || profile.gender;
  profile.birthday = payload.birthday || profile.birthday;
  profile.age = calculateAge(profile.birthday);

  return {
    ...profile,
    ...getProfileReportMeta(profile.id)
  };
}

function deleteProfile(profileId) {
  const hasReports = reports.some((item) => item.profileId === profileId);
  if (hasReports) {
    return {
      success: false,
      message: '当前档案下存在报告，需先迁移或删除报告'
    };
  }

  const index = profiles.findIndex((item) => item.id === profileId);
  if (index === -1) {
    return {
      success: false,
      message: '档案对象不存在'
    };
  }

  profiles.splice(index, 1);
  return {
    success: true
  };
}

module.exports = {
  profiles,
  reports,
  getProfileById,
  getProfilesWithMeta,
  getReportsByProfileId,
  getReportById,
  getLatestReport,
  getDashboard,
  getTrendByIndicator,
  getAvailableYears,
  getYearlyAnalysis,
  createProfile,
  updateProfile,
  deleteProfile
};
