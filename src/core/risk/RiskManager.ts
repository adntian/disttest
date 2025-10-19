// 风控：小资金模式、滑点/费用校正、止盈止损、追踪止损（占位/简化）
export class RiskManager {
  private maxPositionUSD = Number(process.env.RISK_MAX_POSITION_USD || 2000);
  private maxOrderUSD = Number(process.env.RISK_MAX_ORDER_USD || 200);
  private slippageBps = Number(process.env.RISK_SLIPPAGE_BPS || 5); // 0.05%

  suggestQty(symbol: string, maxQty: number) {
    // 简化：遵循 maxOrderUSD
    // symbol 定价未知，这里假设由外层控制 maxQty
    return Math.min(maxQty, this.maxOrderUSD / 50000); // 以 BTC ~ 50k 为估
  }

  // 止盈止损动态调整（占位）
  dynamicStops(entry: number) {
    const tp = entry * 1.001; // +0.1%
    const sl = entry * 0.999; // -0.1%
    return { takeProfit: tp, stopLoss: sl };
  }
}
