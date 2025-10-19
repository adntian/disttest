import { EventEmitter } from 'events';
import { MarketDataHub } from '../market/MarketDataHub';
import { StrategyRegistry } from './StrategyRegistry';
import { Ticker } from '../types';
import { logger } from '../../logging/logger';

// AutoCalibrator：
// - 监听 ticker，计算主交易所与对冲交易所之间的点差分布
// - 动态调整 simple-spread 策略的 minSpread，使其兼顾费用/滑点与市场噪声
// - 可用于小资金模式，避免过度交易
export class AutoCalibrator extends EventEmitter {
  private last: Map<string, Ticker> = new Map();
  private spreads: number[] = [];
  private timer?: NodeJS.Timeout;

  constructor(private hub: MarketDataHub, private strategies: StrategyRegistry) {
    super();
    this.setMaxListeners(100);
    this.hub.on('ticker', (t: Ticker) => this.onTicker(t));
  }

  start() {
    if (this.timer) return;
    this.timer = setInterval(() => this.recompute(), 10_000);
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
  }

  private onTicker(t: Ticker) {
    this.last.set(t.exchange + ':' + t.symbol, t);
    const p = this.strategies.getParams('simple-spread') as any;
    if (!p || !p.symbols) return;
    for (const sym of p.symbols) {
      // 主交易所与每个对冲交易所之间的两种方向
      const a = this.last.get(p.primary + ':' + sym);
      if (!a) continue;
      for (const h of p.hedgers || []) {
        const b = this.last.get(h + ':' + sym);
        if (!b) continue;
        const spreadSell = (a.bid - b.ask) / Math.max(b.ask, 1e-9);
        const spreadBuy = (b.bid - a.ask) / Math.max(a.ask, 1e-9);
        if (Number.isFinite(spreadSell)) this.push(spreadSell);
        if (Number.isFinite(spreadBuy)) this.push(spreadBuy);
      }
    }
  }

  private push(v: number) {
    this.spreads.push(v);
    if (this.spreads.length > 2000) this.spreads.shift();
  }

  private recompute() {
    if (this.spreads.length < 50) return; // 数据不足
    const mean = this.spreads.reduce((s, x) => s + x, 0) / this.spreads.length;
    const variance = this.spreads.reduce((s, x) => s + (x - mean) * (x - mean), 0) / this.spreads.length;
    const sigma = Math.sqrt(Math.max(variance, 0));

    const feeBpsPrimary = Number(process.env.FEE_BPS_PRIMARY || 5);
    const feeBpsHedge = Number(process.env.FEE_BPS_HEDGE || 5);
    const slippageBps = Number(process.env.SLIPPAGE_BPS || 5);
    const feeBuf = (feeBpsPrimary + feeBpsHedge + slippageBps) / 10_000; // 相对比例

    const candidate = Math.max(0.0002, Math.min(0.01, feeBuf + sigma));

    // 应用到策略参数
    const prev = (this.strategies.getParams('simple-spread') as any) || {};
    const next = { ...prev, minSpread: candidate };
    this.strategies.setParams('simple-spread', next);

    logger.debug({ minSpread: candidate.toFixed(6), sigma: sigma.toFixed(6), feeBuf: feeBuf.toFixed(6) }, 'AutoCalibrator 更新 minSpread');
    this.emit('calibrated', next);
  }
}
