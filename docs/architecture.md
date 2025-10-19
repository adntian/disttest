# 架构与设计说明

本系统以“可插拔扩展、实时低延迟、风控优先”为目标设计，采用分层模块化架构：

- API 层：鉴权/路由/校验/错误处理，提供 REST + SSE（实时数据）
- 引擎层：
  - MarketDataHub：统一订阅行情（Trade/OrderBook/Funding），统计延迟/吞吐
  - SignalEngine：特征工程与信号输出
  - ArbitrageEngine：机会发现与下单建议（不含实际下单）
  - ExecutionEngine：订单路由与执行、重试与部分成交处理
  - RiskManager：仓位/资金/价格/波动/风控阈值与止盈止损
- 交易所适配器层：
  - BaseConnector：抽象接口，定义订阅/查询/下单/撤单等
  - 具体实现：Backpack、Binance、OKX、Bybit 等
- 数据层：
  - MongoDB：用户、策略、交易记录、系统事件
  - Redis：实时缓冲、去重、节流、分布式锁
- 安全层：
  - Keystore：AES-256-GCM 加密机密字段，主密钥启动时交互式输入
  - Logger：统一日志 + 脱敏（API Key、Token、私钥等）
- 通知层：
  - Telegram/Feishu/DingTalk/Webhook

## 生命周期

1. 启动：
   - 控制台提示输入主密钥（或读取安全注入的环境变量）
   - 初始化 Mongo/Redis、加载配置、注册策略与交易所
   - 建立订阅，开始数据流动与延迟监控

2. 运行：
   - MarketDataHub 聚合 Trade/Depth/Funding，计算实时特征
   - SignalEngine 输出信号，ArbitrageEngine 根据不同套利类型筛选机会
   - RiskManager 评估风险，ExecutionEngine 执行订单（或仅模拟）
   - 通知层推送重要事件与异常

3. 关闭：
   - 优雅退出，取消订阅，持久化状态

## 策略与参数

- 策略采用参数 Schema（zod）约束，支持“行业最优模板”，并可按波动/流动性/费用自适应调整
- 标签设计支持：二分类、多分类、回归与序列预测；推荐使用成本校正后的净回报

## 数据保护

- 机密字段：存储为 `{ciphertext, iv, authTag, kdfSalt}` 结构
- 主密钥：不落盘；解密失败立即告警并阻断访问敏感功能
- API 响应：敏感字段默认脱敏/移除

## 接入 Backpack 与主流 CEX

- 通过实现 `BaseConnector`：
  - 公开行情：WS 订阅 ticker/trade/depth
  - 交易接口：REST/WS 下单、撤单、订单查询（本项目默认以仿真/占位符实现）
  - Funding Rate 等衍生品数据（若支持）

## 可观测性

- 日志：pino JSON 日志 + pretty（开发模式）
- 指标：消息延迟、订阅成功率、重连次数、订单状态
- 告警：异常/重大事件 -> 通知器

## 扩展建议

- 引入因子库/ML：对接特征存储与在线学习
- 交易回测与仿真撮合：离线回测、线上影子下单
- 多实例高可用：Redis 分布式锁 + 领导者选举
