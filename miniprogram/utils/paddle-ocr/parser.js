var RANGE_SPLIT_REG = /[-~－—]/;
var NUMBER_REG = /[<>≤≥]?\s*-?\d+(?:\.\d+)?/;
var KNOWN_INDICATORS = [
  '空腹血糖',
  '餐后血糖',
  '糖化血红蛋白',
  '总胆固醇',
  '甘油三酯',
  '高密度脂蛋白',
  '低密度脂蛋白',
  '尿酸',
  '肌酐',
  '尿素',
  '丙氨酸氨基转移酶',
  '天门冬氨酸氨基转移酶',
  '白细胞',
  '红细胞',
  '血红蛋白',
  '血小板',
  '收缩压',
  '舒张压',
  '体重指数',
  'BMI'
];

function normalizeText(text) {
  return String(text || '')
    .replace(/\r/g, '\n')
    .replace(/[|｜]/g, ' ')
    .replace(/[：]/g, ':')
    .replace(/\s+/g, ' ')
    .trim();
}

function toNumber(value) {
  var match = String(value || '').replace(/≤/g, '<=').replace(/≥/g, '>=').match(/-?\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : null;
}

function parseRange(rangeText) {
  rangeText = String(rangeText || '').replace(/\s+/g, '');
  if (!rangeText) return null;

  if (RANGE_SPLIT_REG.test(rangeText)) {
    var parts = rangeText.split(RANGE_SPLIT_REG);
    var low = toNumber(parts[0]);
    var high = toNumber(parts[1]);
    if (low !== null && high !== null) {
      return {
        type: 'between',
        low: low,
        high: high,
        label: low + '-' + high
      };
    }
  }

  if (/^(<|≤|<=)/.test(rangeText)) {
    return {
      type: 'max',
      high: toNumber(rangeText),
      label: rangeText
    };
  }

  if (/^(>|≥|>=)/.test(rangeText)) {
    return {
      type: 'min',
      low: toNumber(rangeText),
      label: rangeText
    };
  }

  return null;
}

function getStatus(valueText, rangeText) {
  var value = toNumber(valueText);
  var range = parseRange(rangeText);
  if (value === null || !range) {
    return {
      status: 'unknown',
      abnormal: false,
      statusText: '待确认'
    };
  }

  if (range.type === 'between') {
    if (value < range.low) return { status: 'low', abnormal: true, statusText: '偏低' };
    if (value > range.high) return { status: 'high', abnormal: true, statusText: '偏高' };
    return { status: 'normal', abnormal: false, statusText: '正常' };
  }

  if (range.type === 'max') {
    if (value > range.high) return { status: 'high', abnormal: true, statusText: '偏高' };
    return { status: 'normal', abnormal: false, statusText: '正常' };
  }

  if (range.type === 'min') {
    if (value < range.low) return { status: 'low', abnormal: true, statusText: '偏低' };
    return { status: 'normal', abnormal: false, statusText: '正常' };
  }

  return {
    status: 'unknown',
    abnormal: false,
    statusText: '待确认'
  };
}

function cleanIndicatorName(name) {
  return String(name || '')
    .replace(/^(项目|指标|名称|检查项目|检验项目)/, '')
    .replace(/[:：]/g, '')
    .trim();
}

function findIndicatorName(line) {
  for (var i = 0; i < KNOWN_INDICATORS.length; i++) {
    if (line.indexOf(KNOWN_INDICATORS[i]) >= 0) return KNOWN_INDICATORS[i];
  }
  var match = line.match(/^([\u4e00-\u9fa5A-Za-z0-9（）()\/+\-]{2,18})/);
  return match ? cleanIndicatorName(match[1]) : '';
}

function parseIndicatorLine(line, index) {
  line = normalizeText(line);
  if (!line || !NUMBER_REG.test(line)) return null;
  if (/^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}/.test(line)) return null;

  var name = findIndicatorName(line);
  if (!name) return null;

  var numbers = line.match(/[<>≤≥]?\s*-?\d+(?:\.\d+)?/g) || [];
  if (!numbers.length) return null;
  var value = numbers[0].replace(/\s+/g, '');

  var rangeMatch = line.match(/([<>≤≥]?\s*-?\d+(?:\.\d+)?\s*[-~－—]\s*[<>≤≥]?\s*-?\d+(?:\.\d+)?|[<>≤≥]\s*-?\d+(?:\.\d+)?)/g);
  var range = '';
  if (rangeMatch && rangeMatch.length) {
    range = rangeMatch[rangeMatch.length - 1].replace(/\s+/g, '');
    if (range === value && rangeMatch.length > 1) {
      range = rangeMatch[rangeMatch.length - 2].replace(/\s+/g, '');
    }
  }

  var afterValue = line.slice(line.indexOf(value) + value.length);
  var unitMatch = afterValue.match(/(mmol\/L|mg\/dL|umol\/L|μmol\/L|U\/L|g\/L|10\^9\/L|x10\^9\/L|%|mmHg|kg\/m2|pg|fl|[a-zA-Z]+\/?[a-zA-Z]*)/);
  var unit = unitMatch ? unitMatch[1] : '';
  var status = getStatus(value, range);

  return {
    id: 'indicator_' + Date.now() + '_' + index,
    name: name,
    value: value,
    unit: unit,
    range: range,
    status: status.status,
    abnormal: status.abnormal,
    statusText: status.statusText,
    rawText: line
  };
}

function splitTextLines(text) {
  return String(text || '')
    .replace(/[；;]/g, '\n')
    .replace(/\s{2,}/g, '\n')
    .split(/\n/)
    .map(function (line) {
      return line.trim();
    })
    .filter(Boolean);
}

function parseIndicatorsFromText(text) {
  var lines = splitTextLines(text);
  var seen = {};
  var indicators = [];

  lines.forEach(function (line, index) {
    var item = parseIndicatorLine(line, index);
    if (!item || seen[item.name]) return;
    seen[item.name] = true;
    indicators.push(item);
  });

  return indicators;
}

function buildIndicatorFromManual(input) {
  input = input || {};
  var line = [input.name, input.value, input.unit, input.range].filter(Boolean).join(' ');
  var parsed = parseIndicatorLine(line, 0);
  if (parsed) return parsed;

  var status = getStatus(input.value, input.range);
  return {
    id: 'indicator_' + Date.now(),
    name: cleanIndicatorName(input.name) || '手动指标',
    value: String(input.value || '').trim(),
    unit: String(input.unit || '').trim(),
    range: String(input.range || '').trim(),
    status: status.status,
    abnormal: status.abnormal,
    statusText: status.statusText,
    rawText: line
  };
}

module.exports = {
  normalizeText: normalizeText,
  parseRange: parseRange,
  getStatus: getStatus,
  parseIndicatorsFromText: parseIndicatorsFromText,
  buildIndicatorFromManual: buildIndicatorFromManual
};
