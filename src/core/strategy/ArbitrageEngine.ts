import { EventEmitter } from 'events';
import { MarketDataHub } from '../market/MarketDataHub';
import { StrategyRegistry } from './StrategyRegistry';
import { ExecutionEngine } from '../execution/ExecutionEngine';
import { RiskManager } from '../risk/RiskManager';
import { Ticker } from '../types';
import { calcSpread } from '../utils/math';
import { logger } from '../../logging/logger';

export class ArbitrageEngine extends EventEmitter {
  private active = false;
  // 维护最新价格
  private lastTicker: Map<string, Ticker> = new Map();

  constructor(
    private marketHub: MarketDataHub,
    private strategies: StrategyRegistry,
    private exec: ExecutionEngine,
    private risk: RiskManager
  ) {
    super();
    this.setMaxListeners(100);
    this.marketHub.on('ticker', (t: Ticker) => this.onTicker(t));
  }

  start() { this.active = true; }
  stop() { this.active = false; }
  isRunning() { return this.active; }

  private onTicker(t: Ticker) {
    this.lastTicker.set(t.exchange + ':' + t.symbol, t);
    if (!this.active) return;
    // 简单示例：基于 StrategyRegistry 的 simple-spread 与 funding-basis
    this.trySimpleSpread();
    this.tryFundingBasis();
  }

  private getTicker(ex: string, sym: string): Ticker | undefined {
    return this.lastTicker.get(ex + ':' + sym);
  }

  // 现货↔现货：主交易所做主动交易，其它交易所对冲
  private trySimpleSpread() {
    const def = this.strategies.get('simple-spread');
    if (!def) return;
    const p = this.strategies.getParams('simple-spread') as any;
    for (const sym of p.symbols) {
      const primary = this.getTicker(p.primary, sym);
      if (!primary) continue;
      for (const h of p.hedgers) {
        const hedge = this.getTicker(h, sym);
        if (!hedge) continue;
        // 主交易所卖，其他买（赚点差）
        const spreadSell = calcSpread(primary.bid, hedge.ask);
        // 主交易所买，其他卖
        const spreadBuy = calcSpread(hedge.bid, primary.ask);
        const minSpread = p.minSpread;
        if (spreadSell > minSpread) {
          const qty = this.risk.suggestQty(sym, p.maxQty);
          this.emit('arb:opportunity', { type: 'spot-spot', sym, direction: 'sell-primary', spread: spreadSell, qty });
          this.exec.simulateDualLeg({ primary: p.primary, hedge: h, sym, side: 'sell', qty, primaryPx: primary.bid, hedgePx: hedge.ask });
          logger.info({ sym, spread: spreadSell }, '发现现货点差（卖主买对冲）');
        } else if (spreadBuy > minSpread) {
          const qty = this.risk.suggestQty(sym, p.maxQty);
          this.emit('arb:opportunity', { type: 'spot-spot', sym, direction: 'buy-primary', spread: spreadBuy, qty });
          this.exec.simulateDualLeg({ primary: p.primary, hedge: h, sym, side: 'buy', qty, primaryPx: primary.ask, hedgePx: hedge.bid });
          logger.info({ sym, spread: spreadBuy }, '发现现货点差（买主卖对冲）');
        }
      }
    }
  }

  // 现货↔永续：资金费率 + 溢价；占位逻辑
  private async tryFundingBasis() {
    const def = this.strategies.get('funding-basis');
    if (!def) return;
    const p = this.strategies.getParams('funding-basis') as any;
    for (const sym of p.symbols) {
      const spot = this.getTicker(p.spotEx, sym);
      const perp = this.getTicker(p.perpEx, sym);
      if (!spot || !perp) continue;
      const basis = (perp.bid + perp.ask) / 2 - (spot.bid + spot.ask) / 2;
      const annualized = Math.abs(basis) / ((spot.bid + spot.ask) / 2) * 52; // 粗略按周换算
      if (annualized > p.minAnnualized) {
        const qty = this.risk.suggestQty(sym, p.maxQty);
        this.emit('arb:opportunity', { type: 'spot-perp', sym, basis, annualized, qty });
      }
    }
  }
}

