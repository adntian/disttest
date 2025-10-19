# 多中心化交易所（含 Backpack）套利与对刷系统

本项目是一个生产级、可插拔的 CEX 套利/对刷平台，支持 Backpack 与其它主流中心化交易所（Binance/OKX/Bybit 等）的现货↔现货、现货↔合约、合约↔合约套利。

- 技术栈：Node.js + TypeScript，MongoDB（持久化），Redis（缓存/队列）
- 控制台：内置 Web 控制台（TG 登录），实时查看订阅数据、延时、套利机会与统计
- 安全合规：机密数据本地加密存储（AES-256-GCM，主密钥启动时交互式输入），日志脱敏、权限校验、速率限制、CORS/Helmet 加固
- 通知：Webhook / Telegram / 飞书 / 钉钉
- 架构：模块化/插件化，交易所适配器、策略引擎、风控、执行器、信号与特征工程、监控报警
- 适配器：Binance Spot（实时 WS）、Bybit Spot（实时 WS）、Backpack Spot（占位）、OKX Perp（资金费率 REST）

重要说明：本仓库默认启用离线/仿真模式与公开行情，仅用于技术演示。实际接入交易与资金前，请务必进行严格的风控与合规评估。

## 快速开始

1) 安装依赖

- Node.js >= 18
- MongoDB、Redis

2) 配置环境变量

复制 `.env.example` 为 `.env` 并按需修改。

3) 启动后端（首次启动需输入主密钥）

```
# 开发
npm run dev

# 构建 + 运行
npm run build && npm start
```

后端启动时，会在控制台交互式提示“请输入解密密码”，用于解锁加密的 API Key 等敏感字段。

4) 访问控制台

- 打开浏览器访问 http://localhost:3000
- 使用 Telegram 登录（前端集成 TG Login Widget；后端验证签名）

## 核心能力

- 市场数据
  - 交易级（tick/trade）、盘口/深度（L1-L5）、撮合/流动性指标
  - 衍生品：Funding rate、OI、多空比（若交易所支持）
  - 延迟监控：订阅端到端延时、消息速率

- 特征工程与信号
  - 价格/成交/深度衍生特征：EMA/MA/RSI/MACD/VWAP/ATR/动量
  - 盘口不平衡、订单簿滑动窗口不平衡、订单 churn、鲸鱼单提示
  - 溢价/倒挂（现货 vs 永续）、价格一二阶导、不同窗口统计

- 策略与套利
  - 现货↔现货、现货↔合约、合约↔合约
  - 资金费率套利、跨市场价差套利、盘口驱动的微结构套利
  - 行业“最优方案”参数模板与自动生成功能，可按波动/流动性/费用等维度自适应

- 风控与执行
  - 资金、风控、仓位限额；滑点、手续费、成本校正
  - 止盈止损、追踪止损，动态阈值调整
  - 主动/被动下单偏好、IOC/FOK/限价/市价策略

- 运营与可观测性
  - Web 控制台：策略开关、参数调优（非敏感）、延迟/数据流监控
  - 重要事件与异常：Webhook/TG/飞书/钉钉推送
  - 日志脱敏、HTTP 访问日志、系统事件审计

## 目录结构

- src/
  - index.ts 启动入口（交互式主密钥输入）
  - api/ HTTP API、SSE、鉴权、错误处理
  - core/ 引擎层（数据、策略、风控、执行、指标）
  - exchanges/ 交易所适配器（Backpack/Binance/OKX/Bybit ...）
  - database/ Mongo/Redis 连接与模型
  - security/ 加解密、脱敏
  - notifications/ 通知适配器
  - public/ Web 控制台静态资源
  
- docs/
  - architecture.md 设计与扩展说明

## 安全与合规

- 主密钥：仅用于本实例解密机密字段，绝不写入日志/网络，不支持远端回传
- 机密字段：AES-256-GCM 加密，含 API Key/Secret、私钥等
- 前后端：前端不回传机密；后端严格字段白名单输出
- 鉴权：TG 登录 + JWT；角色与权限（后续可扩展 RBAC）

## 开发建议

- 新增交易所：实现 `BaseConnector` 接口，注册到 `MarketDataHub`
- 新增策略：在 `StrategyRegistry` 注册策略与参数 Schema（zod），由 `ArbitrageEngine` 调用
- 风险最小化：小资金模式/限价优先、严格滑点与仓位限制、逐步放量

更多细节见 docs/architecture.md
