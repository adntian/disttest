import { BaseConnector } from './BaseConnector';
import { Ticker, TradeTick, OrderBookSnapshot } from '../types';
import { logger } from '../../logging/logger';

// Backpack 适配器占位实现：
// 如需真实接入，请参考 Backpack Exchange 官方文档，填充 WS/REST 端点与签名流程
export class BackpackSpotConnector extends BaseConnector {
  constructor() {
    super('backpack-spot', 'Backpack Spot', 'spot');
  }

  async connect() {
    this.connected = true;
    logger.info('BackpackSpotConnector 已初始化（占位符实现）');
  }

  async subscribeTrades(symbols: string[], onTick: (t: TradeTick) => void) {
    logger.warn({ symbols }, 'Backpack trades 订阅占位符，未开启真实连接');
  }

  async subscribeTicker(symbols: string[], onTick: (t: Ticker) => void) {
    logger.warn({ symbols }, 'Backpack ticker 订阅占位符，未开启真实连接');
  }

  async subscribeOrderBook(symbols: string[], onSnap: (ob: OrderBookSnapshot) => void) {
    logger.warn({ symbols }, 'Backpack orderbook 订阅占位符，未开启真实连接');
  }
}
