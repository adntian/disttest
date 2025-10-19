# TODO 清单（分阶段实现与验收）

状态说明：
- [x] 已完成
- [ ] 待办
- [~] 进行中/占位实现

核心基础
- [x] 项目脚手架（TypeScript/Express/Mongo/Redis/Pino/WS）
- [x] 加密存储（Keystore AES-256-GCM，启动交互式解密）
- [x] 模型定义（用户/交易所账户/策略/套利记录/系统事件）
- [x] 日志脱敏、基础安全（Helmet/CORS/RateLimit/JWT）
- [x] Web 控制台基础（TG 登录、SSE 事件、简单仪表盘）

行情与交易所
- [x] MarketDataHub 聚合与延迟指标
- [x] Binance Spot 公开行情（ticker/trade/depth）
- [~] Backpack Spot 适配器占位（待接入真实 WS/REST）
- [x] OKX Perp 适配器：资金费率获取（REST）
- [x] Bybit Spot 公开行情（ticker/trade/bookTicker）

策略与引擎
- [x] 策略注册中心（zod 参数校验、参数覆盖）
- [x] 简单点差套利（spot↔spot）机会发现（模拟执行）
- [~] 资金费率套利（spot↔perp）占位逻辑
- [x] 执行引擎：IOC/FOK/限价/市价模拟支持
- [x] 风控：小资金模式/动态止盈止损（占位）
- [x] 自动校正：根据点差分布动态调整 minSpread（新增 AutoCalibrator）

可观测与运营
- [x] 通知：Webhook/TG/飞书/钉钉
- [x] SSE 实时机会与成交推送
- [x] 交易落库与查询 API
- [ ] 指标上报/更多系统告警

前端控制台
- [x] 展示连接器、指标、实时事件
- [x] 策略参数查看与修改（新增 UI）
- [x] 交易记录查看（新增 UI）
- [x] 交易所账户管理界面（仅非敏感信息）

文档
- [x] README 与架构文档
- [x] 策略模板与推荐参数（docs/strategy-templates.md）

后续增强
- [ ] 实现 Backpack/OKX/Bybit 实盘签名下单与风控回路
- [ ] 引入更丰富信号（OI/多空比/订单簿 churn/鲸鱼单等）
- [ ] 回测与仿真撮合/影子下单
- [ ] 多实例高可用与分布式锁
