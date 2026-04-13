# 康档管家小程序项目说明

## 当前内容

当前仓库已新增一个可直接在微信开发者工具中打开的原生小程序骨架，目录为：

```text
miniprogram/
```

已包含页面：

1. 首页
2. 报告列表页
3. 上传报告页
4. 报告详情页
5. 年度分析页
6. 指标趋势页
7. 家庭档案页
8. 我的页面

## 当前实现方式

首版使用本地 `mock-data` 驱动页面，目的是先把“康档管家”的完整用户路径跑通：

1. 切换本人/家庭成员
2. 查看首页摘要
3. 查看报告列表
4. 进入报告详情
5. 查看年度分析
6. 查看单指标趋势
7. 进入上传页体验 OCR 接入位

## 如何运行

1. 打开微信开发者工具
2. 选择导入项目
3. 项目目录选择当前仓库根目录或直接选择 `miniprogram` 所在目录
4. AppID 可先使用测试号
5. 编译后进入首页查看

## 如何启动后端骨架

后端代码目录：

```text
server/
```

启动步骤：

1. 进入 `server`
2. 执行 `npm install`
3. 执行 `npm run dev`
4. 服务默认启动在 `http://localhost:3000`

健康检查接口：

```text
GET /api/health
```

## 前后端联调方式

1. 先启动后端骨架服务
2. 打开 `miniprogram/config/env.js`
3. 将 `useMock` 改为 `false`
4. 保持 `baseURL` 为 `http://localhost:3000/api`
5. 重新编译小程序

当前已提供的后端骨架接口包括：

1. 登录
2. 档案对象
3. 报告列表/详情/新增/修改/删除
4. 文件上传凭证与文件回写
5. OCR 任务与 OCR 确认
6. 首页分析摘要
7. 年度分析
8. 单指标趋势
9. 提醒列表与已读

## 下一步建议

推荐按下面顺序继续开发：

1. 接入真实登录与用户体系
2. 将 `miniprogram/config/env.js` 中的 `useMock` 改为 `false`
3. 按 `server/sql/schema.sql` 建库建表
4. 按 `server/docs/api.md` 实现后端接口
5. 接入腾讯云 COS 上传
6. 接入腾讯云 OCR
7. 接入真实 MySQL 持久化
8. 接入图表组件展示趋势折线图
9. 新增后台配置页与数据库

## 关键文件

- `miniprogram/app.json`：页面注册与 tabBar
- `miniprogram/config/env.js`：mock 与真实接口切换配置
- `miniprogram/utils/mock-data.js`：模拟业务数据
- `miniprogram/utils/request.js`：请求封装
- `miniprogram/services/report.js`：页面数据访问层
- `miniprogram/pages/index/`：首页
- `miniprogram/pages/upload/`：上传页
- `miniprogram/pages/ocr-review/`：OCR 校对页
- `miniprogram/pages/report-detail/`：报告详情页
- `miniprogram/pages/analysis/`：年度分析页
- `miniprogram/pages/trend/`：指标趋势页
- `server/sql/schema.sql`：MySQL 建表脚本
- `server/docs/api.md`：后端接口文档
- `server/src/app.js`：后端服务入口
- `server/src/data/mock-db.js`：后端 mock 数据
- `server/src/modules/`：后端模块路由

## 本轮优化内容

1. 前端服务层支持 mock 与真实 API 双模式切换
2. 首页、报告页、详情页、分析页、趋势页、家庭页增加加载态与失败兜底
3. OCR 流程改为“创建任务 -> 查询任务 -> 校对确认”结构
4. 后端补齐 `files` 与 `reminders` 路由
5. 前后端接口与文档进一步对齐
