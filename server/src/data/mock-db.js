const profiles = [
  {
    id: 1,
    profileType: 'self',
    displayName: '我自己',
    relation: '本人',
    gender: 'male',
    birthday: '1995-05-12'
  },
  {
    id: 2,
    profileType: 'family_member',
    displayName: '王秀兰',
    relation: '母亲',
    gender: 'female',
    birthday: '1968-07-10'
  }
];

const reports = [
  {
    id: 101,
    profileId: 1,
    reportYear: 2026,
    checkDate: '2026-03-18',
    hospitalName: '上海嘉衡体检中心',
    sourceType: 'image',
    tags: ['年度体检', 'OCR已校对'],
    summary: '本次存在 3 项异常，血脂较去年改善，空腹血糖略有上升。',
    abnormalCount: 3,
    riskLevel: 'medium',
    indicators: [
      { id: 1001, name: '空腹血糖', value: '6.2', unit: 'mmol/L', range: '3.9-6.1', trend: '轻微变坏', status: 'high' },
      { id: 1002, name: '总胆固醇', value: '5.1', unit: 'mmol/L', range: '0-5.2', trend: '明显变好', status: 'normal' },
      { id: 1003, name: '尿酸', value: '458', unit: 'umol/L', range: '208-428', trend: '持续异常', status: 'high' }
    ]
  },
  {
    id: 102,
    profileId: 1,
    reportYear: 2025,
    checkDate: '2025-03-22',
    hospitalName: '上海嘉衡体检中心',
    sourceType: 'image',
    tags: ['年度体检'],
    summary: '血脂和尿酸偏高，建议控制饮食并保持运动。',
    abnormalCount: 4,
    riskLevel: 'medium',
    indicators: [
      { id: 1004, name: '空腹血糖', value: '5.8', unit: 'mmol/L', range: '3.9-6.1', trend: '首次记录', status: 'normal' },
      { id: 1005, name: '总胆固醇', value: '5.7', unit: 'mmol/L', range: '0-5.2', trend: '首次记录', status: 'high' },
      { id: 1006, name: '尿酸', value: '472', unit: 'umol/L', range: '208-428', trend: '首次记录', status: 'high' }
    ]
  },
  {
    id: 103,
    profileId: 2,
    reportYear: 2025,
    checkDate: '2025-11-02',
    hospitalName: '杭州康宁健康中心',
    sourceType: 'manual',
    tags: ['复查'],
    summary: '血压与空腹血糖持续异常，建议按时复查。',
    abnormalCount: 4,
    riskLevel: 'high',
    indicators: [
      { id: 1007, name: '收缩压', value: '146', unit: 'mmHg', range: '90-140', trend: '持续异常', status: 'high' },
      { id: 1008, name: '舒张压', value: '92', unit: 'mmHg', range: '60-90', trend: '持续异常', status: 'high' },
      { id: 1009, name: '空腹血糖', value: '6.8', unit: 'mmol/L', range: '3.9-6.1', trend: '轻微变坏', status: 'high' }
    ]
  }
];

module.exports = {
  profiles,
  reports
};
