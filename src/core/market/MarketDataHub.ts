import { EventEmitter } from 'events';
import { Ticker, TradeTick, OrderBookSnapshot, ExchangeConnector } from '../types';
import { logger } from '../../logging/logger';
import { BinanceSpotConnector } from '../exchange/BinanceSpotConnector';
import { BackpackSpotConnector } from '../exchange/BackpackSpotConnector';
import { OKXPerpConnector } from '../exchange/OKXPerpConnector';
import { BybitSpotConnector } from '../exchange/BybitSpotConnector';

export interface MarketHubMetrics {
  lastMessageAt: number;
  msgCount: number;
  avgLatencyMs: number;
}

export class MarketDataHub extends EventEmitter {
  connectors: Map<string, ExchangeConnector> = new Map();
  metrics: Map<string, MarketHubMetrics> = new Map();

  constructor() {
    super();
    this.setMaxListeners(100);
    // 默认注册部分适配器
    this.register(new BinanceSpotConnector());
    this.register(new BackpackSpotConnector());
    this.register(new BybitSpotConnector());
    this.register(new OKXPerpConnector());
  }

  register(conn: ExchangeConnector) {
    this.connectors.set(conn.id, conn);
    this.metrics.set(conn.id, { lastMessageAt: 0, msgCount: 0, avgLatencyMs: 0 });
  }

  listConnectors() {
    return Array.from(this.connectors.values()).map(c => ({ id: c.id, name: c.name, market: c.market }));
  }

  async start(symbolMap: Record<string, string[]>) {
    for (const [id, symbols] of Object.entries(symbolMap)) {
      const c = this.connectors.get(id);
      if (!c) { logger.warn({ id }, '未知连接器'); continue; }
      await c.connect();
      const onTicker = (t: Ticker) => this.onTicker(id, t);
      const onTrade = (t: TradeTick) => this.onTrade(id, t);
      const onOB = (ob: OrderBookSnapshot) => this.onOrderBook(id, ob);
      try { await c.subscribeTicker?.(symbols, onTicker); } catch (e) { logger.error({ e }, '订阅 ticker 失败'); }
      try { await c.subscribeTrades?.(symbols, onTrade); } catch (e) { logger.error({ e }, '订阅 trades 失败'); }
      try { await c.subscribeOrderBook?.(symbols, onOB); } catch (e) { logger.error({ e }, '订阅 orderbook 失败'); }
    }
  }

  private updateMetrics(id: string, srcTs?: number) {
    const m = this.metrics.get(id)!;
    m.msgCount += 1;
    m.lastMessageAt = Date.now();
    if (srcTs && srcTs > 0) {
      const lat = Date.now() - srcTs;
      m.avgLatencyMs = m.avgLatencyMs === 0 ? lat : (m.avgLatencyMs * 0.9 + lat * 0.1);
    }
  }

  private onTicker(id: string, t: Ticker) {
    this.updateMetrics(id, t.ts);
    this.emit('ticker', t);
  }
  private onTrade(id: string, t: TradeTick) {
    this.updateMetrics(id, t.ts);
    this.emit('trade', t);
  }
  private onOrderBook(id: string, ob: OrderBookSnapshot) {
    this.updateMetrics(id, ob.ts);
    this.emit('orderbook', ob);
  }
}
