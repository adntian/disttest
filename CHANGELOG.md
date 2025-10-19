# 变更日志

## 0.1.0
- 初始化项目结构（Node.js + TypeScript + Express + Mongo + Redis）
- 安全：Keystore 加密、JWT、Helmet/CORS/RateLimit、日志脱敏
- 市场：MarketDataHub、Binance Spot 订阅（trade/ticker/depth）
- 交易所：Backpack/OKX 适配器占位
- 策略：注册中心 + 简单点差套利/资金费率套利（占位）
- 引擎：执行引擎（模拟）；风控（小资金模式、止盈止损占位）
- 自动化：新增 AutoCalibrator 动态调整 minSpread
- 通知：Webhook/TG/飞书/钉钉
- 控制台：Web 前端（TG 登录、SSE、指标/策略管理、交易记录）
- API：/api/market /api/engine /api/strategies /api/exchanges /api/trades
- 文档：README、docs/architecture.md、TODO.md
