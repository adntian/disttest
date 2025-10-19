import { BaseConnector } from './BaseConnector';
import { FundingRate, Ticker, TradeTick, OrderBookSnapshot } from '../types';
import { logger } from '../../logging/logger';

// OKX 永续合约适配器（占位符）
export class OKXPerpConnector extends BaseConnector {
  constructor() { super('okx-perp', 'OKX Perpetual', 'perp'); }

  async connect() { this.connected = true; logger.info('OKXPerpConnector 已初始化（占位符）'); }

  async getFundingRate(symbol: string): Promise<FundingRate | null> {
    // 实际实现应调用 OKX REST /public 获取 funding rate
    return { exchange: 'okx', symbol, rate: 0.0001, ts: Date.now() };
  }

  async subscribeTicker(symbols: string[], onTick: (t: Ticker) => void) {
    logger.warn({ symbols }, 'OKX ticker 订阅占位符');
  }
  async subscribeTrades(symbols: string[], onTick: (t: TradeTick) => void) {
    logger.warn({ symbols }, 'OKX trades 订阅占位符');
  }
  async subscribeOrderBook(symbols: string[], onSnap: (ob: OrderBookSnapshot) => void) {
    logger.warn({ symbols }, 'OKX orderbook 订阅占位符');
  }
}
