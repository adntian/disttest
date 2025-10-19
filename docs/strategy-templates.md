# 策略模板与推荐参数

以下参数为经验模板，实际请根据市场与交易成本调整。

## 现货↔现货 简单点差套利（simple-spread）
- symbols: ["BTCUSDT", "ETHUSDT"]
- primary: 目标/主交易所（活动/成交回扣）
- hedgers: 其他用作对冲的交易所列表
- minSpread: 费用 + 滑点 + 噪声缓冲，例如 8~20 bps
- maxQty: 每笔下单数量上限（小资金模式建议极小化，逐步放量）

动态调整：
- 建议启用 AutoCalibrator，基于点差波动与费用自动修正 minSpread

## 现货↔永续 资金费率套利（funding-basis）
- symbols: ["BTCUSDT"]
- spotEx: 现货交易所（流动性好，提款顺畅）
- perpEx: 永续合约（提供稳定资金费率）
- minAnnualized: 年化阈值，例如 5%~15%
- maxQty: 每笔下单数量上限

注意事项：
- 考虑基差与强平风险、资金费率变动与平台限额
- 建议根据 OI/多空比/推进速度做风险因子加权
