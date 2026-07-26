# PaddleOCR WASM Assets

本目录用于放置小程序本地离线 OCR 资产，不走后端 API。

目标结构：

```text
utils/paddle-ocr/
  index.js
  parser.js
  models/
    wasm/
      runtime.wasm
      kernel100.wasm
    det/
      model.json
      chunk_1.dat
    rec/
      model.json
      chunk_1.dat
      ppocr_keys_v1.txt
```

当前代码会优先检查 `models/det/model.json` 与 `models/rec/model.json`。资产不存在时，不会联网请求模型，会自动进入手动录入指标兜底流程。
# 包体说明

完整 PaddleOCR 模型约 12 MB，不能直接进入微信小程序主包。当前
`project.config.json` 会在预览和上传时排除 `models` 目录；模型不可用时，
统一识别流程会自动重试并切换到手动录入。

生产环境接入模型时，应使用符合微信平台要求的首次使用下载与版本缓存方案，
或替换为满足分包体积限制的轻量模型，不要移除包体排除规则后直接上传。

