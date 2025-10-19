import { ExchangeConnector, FundingRate, OrderBookSnapshot, Ticker, TradeTick, CreateOrderParams, OrderResult } from '../types';

export abstract class BaseConnector implements ExchangeConnector {
  id: string;
  name: string;
  market: 'spot' | 'perp';

  protected connected = false;

  constructor(id: string, name: string, market: 'spot' | 'perp') {
    this.id = id;
    this.name = name;
    this.market = market;
  }

  async connect(): Promise<void> { this.connected = true; }
  async disconnect(): Promise<void> { this.connected = false; }

  async subscribeTrades(symbols: string[], onTick: (t: TradeTick) => void): Promise<void> { /* 可选实现 */ }
  async subscribeOrderBook(symbols: string[], onSnap: (ob: OrderBookSnapshot) => void): Promise<void> { /* 可选实现 */ }
  async subscribeTicker(symbols: string[], onTick: (t: Ticker) => void): Promise<void> { /* 可选实现 */ }

  async getFundingRate(symbol: string): Promise<FundingRate | null> { return null; }

  async createOrder(params: CreateOrderParams): Promise<OrderResult> {
    // 占位符：真实实现需要签名与交易权限
    return { orderId: 'SIM-' + Date.now(), status: 'accepted' };
  }
  async cancelOrder(): Promise<boolean> { return true; }
}
