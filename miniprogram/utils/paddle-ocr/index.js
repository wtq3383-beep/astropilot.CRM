var parser = require('./parser');

var OCR_STATE = {
  initialized: false,
  loading: false,
  engine: null,
  error: ''
};

var MODEL_MANIFEST = {
  backend: 'paddlejs-wasm',
  root: '/utils/paddle-ocr',
  runtime: '/utils/paddle-ocr/models/wasm/runtime.wasm',
  kernel: '/utils/paddle-ocr/models/wasm/kernel100.wasm',
  detection: '/utils/paddle-ocr/models/det/model.json',
  recognition: '/utils/paddle-ocr/models/rec/model.json',
  dictionary: '/utils/paddle-ocr/models/rec/ppocr_keys_v1.txt'
};

function fileExists(path) {
  try {
    wx.getFileSystemManager().accessSync(path);
    return true;
  } catch (error) {
    return false;
  }
}

function resolveLocalPath(relativePath) {
  if (!relativePath) return '';
  if (relativePath.indexOf('wxfile://') === 0) return relativePath;
  if (relativePath.charAt(0) === '/') return relativePath;
  return relativePath;
}

function hasLocalModelAssets() {
  return fileExists(MODEL_MANIFEST.detection) && fileExists(MODEL_MANIFEST.recognition);
}

function readModelGuide() {
  return '请将 PaddleOCR WASM 模型文件放入 miniprogram/utils/paddle-ocr/models/det 与 models/rec。';
}

function init() {
  if (OCR_STATE.initialized) {
    return Promise.resolve({
      ready: true,
      fallback: false
    });
  }
  if (OCR_STATE.loading) {
    return Promise.resolve({
      ready: false,
      fallback: true,
      message: 'OCR模型加载中'
    });
  }

  OCR_STATE.loading = true;

  return new Promise(function (resolve) {
    if (!hasLocalModelAssets()) {
      OCR_STATE.loading = false;
      OCR_STATE.initialized = false;
      OCR_STATE.error = readModelGuide();
      resolve({
        ready: false,
        fallback: true,
        message: OCR_STATE.error
      });
      return;
    }

    OCR_STATE.loading = false;
    OCR_STATE.initialized = true;
    OCR_STATE.error = '';
    resolve({
      ready: true,
      fallback: false
    });
  });
}

function recognizeWithLocalEngine(imagePath) {
  if (!OCR_STATE.engine || typeof OCR_STATE.engine.recognize !== 'function') {
    return Promise.resolve({
      text: '',
      lines: [],
      points: []
    });
  }
  return OCR_STATE.engine.recognize(resolveLocalPath(imagePath));
}

function recognize(imagePath) {
  return init().then(function (state) {
    if (!state.ready) {
      return {
        success: false,
        fallback: true,
        text: '',
        lines: [],
        indicators: [],
        message: state.message || 'OCR模型不可用'
      };
    }

    return recognizeWithLocalEngine(imagePath).then(function (result) {
      var text = result && (result.text || (result.lines || []).join('\n')) || '';
      var indicators = parser.parseIndicatorsFromText(text);
      return {
        success: indicators.length > 0,
        fallback: indicators.length === 0,
        text: text,
        lines: result.lines || [],
        points: result.points || [],
        indicators: indicators,
        message: indicators.length ? '识别完成' : '未识别到有效体检指标'
      };
    }).catch(function (error) {
      return {
        success: false,
        fallback: true,
        text: '',
        lines: [],
        indicators: [],
        message: error && error.message ? error.message : 'OCR识别失败'
      };
    });
  });
}

function recognizeWithRetry(imagePath, options) {
  options = options || {};
  var retries = Number(options.retries);
  if (!isFinite(retries) || retries < 0) retries = 1;

  function run(remaining) {
    return recognize(imagePath).then(function (result) {
      if (result.success || remaining <= 0) return result;
      OCR_STATE.initialized = false;
      OCR_STATE.error = '';
      return run(remaining - 1);
    });
  }
  return run(retries);
}

function chooseAndRecognize(options) {
  return chooseReportImage().then(function (imagePath) {
    if (!imagePath) {
      return { success: false, fallback: true, indicators: [], message: '未选择图片，可手动录入指标' };
    }
    return compressImage(imagePath).then(function (compressedPath) {
      return recognizeWithRetry(compressedPath, options).then(function (result) {
        result.imagePath = imagePath;
        result.compressedPath = compressedPath;
        if (!result.success) result.fallback = true;
        return result;
      });
    });
  }).catch(function (error) {
    return {
      success: false,
      fallback: true,
      indicators: [],
      message: error && error.errMsg && error.errMsg.indexOf('cancel') >= 0
        ? '已取消选择，可手动录入指标'
        : '图片处理失败，可重试或手动录入指标'
    };
  });
}

function compressImage(filePath) {
  return new Promise(function (resolve) {
    if (!filePath || typeof wx.compressImage !== 'function') {
      resolve(filePath);
      return;
    }
    wx.compressImage({
      src: filePath,
      quality: 78,
      success: function (res) {
        resolve(res.tempFilePath || filePath);
      },
      fail: function () {
        resolve(filePath);
      }
    });
  });
}

function chooseReportImage() {
  return new Promise(function (resolve, reject) {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      sizeType: ['compressed'],
      success: function (res) {
        var file = res.tempFiles && res.tempFiles[0];
        resolve(file && (file.tempFilePath || file.path) || '');
      },
      fail: reject
    });
  });
}

module.exports = {
  MODEL_MANIFEST: MODEL_MANIFEST,
  init: init,
  recognize: recognize,
  recognizeWithRetry: recognizeWithRetry,
  chooseAndRecognize: chooseAndRecognize,
  compressImage: compressImage,
  chooseReportImage: chooseReportImage,
  parseIndicatorsFromText: parser.parseIndicatorsFromText,
  buildIndicatorFromManual: parser.buildIndicatorFromManual
};
