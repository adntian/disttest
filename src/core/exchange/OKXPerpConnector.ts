import axios from 'axios';
import { BaseConnector } from './BaseConnector';
import { FundingRate, Ticker, TradeTick, OrderBookSnapshot } from '../types';
import { logger } from '../../logging/logger';

// OKX 永续合约适配器（资金费率 + 行情占位）
export class OKXPerpConnector extends BaseConnector {
  constructor() { super('okx-perp', 'OKX Perpetual', 'perp'); }

  async connect() { this.connected = true; logger.info('OKXPerpConnector 已初始化'); }

  private toOkxInstId(symbol: string) {
    // 简化：仅支持 XXXUSDT → XXX-USDT-SWAP
    if (symbol.endsWith('USDT')) return symbol.replace('USDT', '-USDT-SWAP');
    return symbol + '-USDT-SWAP';
  }

  async getFundingRate(symbol: string): Promise<FundingRate | null> {
    try {
      const instId = this.toOkxInstId(symbol);
      const url = `https://www.okx.com/api/v5/public/funding-rate?instId=${encodeURIComponent(instId)}`;
      const r = await axios.get(url, { timeout: 5000 });
      const data = r.data?.data?.[0];
      if (!data) return null;
      return { exchange: 'okx', symbol, rate: Number(data.fundingRate), ts: Date.now() };
    } catch (e) {
      logger.warn({ e }, 'OKX 获取资金费率失败');
      return null;
    }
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
