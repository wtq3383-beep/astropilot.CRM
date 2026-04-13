# 康档管家 API 对接文档

## 基础约定

- Base URL: `/api`
- 认证方式：小程序登录后服务端签发 `Bearer Token`
- 返回结构统一：

```json
{
  "code": 0,
  "message": "ok",
  "data": {}
}
```

## 1. 登录

### `POST /api/auth/wechat-login`

请求：

```json
{
  "code": "wx_login_code"
}
```

返回：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "token": "jwt_token",
    "user": {
      "id": 1,
      "nickname": "张三"
    }
  }
}
```

## 2. 档案对象

### `GET /api/profiles`

返回当前用户的本人档案和家庭成员档案。

### `POST /api/profiles`

请求：

```json
{
  "profileType": "family_member",
  "displayName": "王秀兰",
  "relation": "母亲",
  "gender": "female",
  "birthday": "1968-07-10"
}
```

### `PUT /api/profiles/:id`

更新档案对象。

### `DELETE /api/profiles/:id`

删除档案对象。若存在报告，接口应返回错误并提示先处理报告数据。

## 3. 报告

### `GET /api/reports`

查询参数：

- `profileId`
- `year`
- `hospitalName`
- `tag`
- `abnormalOnly`

### `POST /api/reports`

请求：

```json
{
  "profileId": 1,
  "checkDate": "2026-03-18",
  "hospitalName": "上海嘉衡体检中心",
  "sourceType": "image",
  "tags": ["年度体检"],
  "status": "draft"
}
```

### `GET /api/reports/:id`

返回报告详情、文件列表、指标结果和分析摘要。

### `PUT /api/reports/:id`

更新报告基础信息。

### `DELETE /api/reports/:id`

删除报告，并级联删除关联文件、OCR 任务、指标结果和分析结果。

## 4. 文件上传

### `POST /api/files/upload-token`

用途：获取 COS 直传凭证。

请求：

```json
{
  "fileName": "report-2026-01.jpg",
  "fileType": "image/jpeg"
}
```

### `POST /api/files/complete`

用途：前端完成上传后回写文件记录。

请求：

```json
{
  "reportId": 1,
  "fileType": "image",
  "fileUrl": "https://cos.example.com/report-2026-01.jpg",
  "fileName": "report-2026-01.jpg",
  "pageIndex": 0
}
```

返回文件记录，并可用于后续触发 OCR。

## 5. OCR

### `POST /api/ocr/tasks`

请求：

```json
{
  "reportId": 1,
  "fileIds": [11, 12]
}
```

返回：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "taskId": 101,
    "status": "processing"
  }
}
```

### `GET /api/ocr/tasks/:id`

返回 OCR 结构化结果，包括基础信息和指标明细。

### `POST /api/ocr/tasks/:id/confirm`

请求：

```json
{
  "baseInfo": {
    "profileName": "我自己",
    "checkDate": "2026-03-18",
    "hospital": "上海嘉衡体检中心"
  },
  "indicators": [
    {
      "name": "空腹血糖",
      "value": "6.1",
      "unit": "mmol/L",
      "range": "3.9-6.1"
    }
  ]
}
```

用途：确认 OCR 结果并落库到 `indicator_results`。

## 6. 指标结果

### `POST /api/indicator-results/batch`

批量保存或覆盖某份报告下的指标结果。

### `GET /api/reports/:id/indicator-results`

获取指定报告的指标明细。

## 7. 分析

### `GET /api/analysis/dashboard`

查询参数：

- `profileId`

返回首页摘要所需数据。

### `GET /api/analysis/yearly`

查询参数：

- `profileId`
- `year`

返回年度统计、改善项、恶化项、持续异常项、风险等级。

### `GET /api/analysis/trend`

查询参数：

- `profileId`
- `indicatorName`

返回单指标历年变化数据。

### `GET /api/analysis/compare`

查询参数：

- `leftReportId`
- `rightReportId`

返回两份报告的逐项对比结果。

## 8. 提醒

### `GET /api/reminders`

查询当前用户提醒列表。

### `PUT /api/reminders/:id/read`

标记提醒已读。

## 10. 当前后端骨架已实现的接口

以下接口已在 `server/src/modules/` 中提供 mock 代码实现，可直接联调：

1. `POST /api/auth/wechat-login`
2. `GET /api/profiles`
3. `POST /api/profiles`
4. `PUT /api/profiles/:id`
5. `DELETE /api/profiles/:id`
6. `GET /api/reports`
7. `POST /api/reports`
8. `GET /api/reports/:id`
9. `PUT /api/reports/:id`
10. `DELETE /api/reports/:id`
11. `POST /api/files/upload-token`
12. `POST /api/files/complete`
13. `POST /api/ocr/tasks`
14. `GET /api/ocr/tasks/:id`
15. `POST /api/ocr/tasks/:id/confirm`
16. `GET /api/analysis/dashboard`
17. `GET /api/analysis/yearly`
18. `GET /api/analysis/trend`
19. `GET /api/reminders`
20. `PUT /api/reminders/:id/read`

## 9. 实现建议

### 服务端最小实现顺序

1. 登录
2. 档案对象
3. 报告新增/详情/列表
4. 文件上传回写
5. OCR 任务
6. OCR 确认落库
7. 年度分析与趋势分析

### 前端联调优先顺序

1. 报告列表
2. 报告详情
3. 上传 + OCR 校对
4. 首页摘要
5. 年度分析
6. 指标趋势
