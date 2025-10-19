// 通用类型定义

export type Market = 'spot' | 'perp';

export interface TradeTick {
  exchange: string;
  symbol: string;
  price: number;
  qty: number;
  side?: 'buy' | 'sell';
  ts: number; // 毫秒
}

export interface OrderBookLevel {
  price: number;
  qty: number;
}

export interface OrderBookSnapshot {
  exchange: string;
  symbol: string;
  bids: OrderBookLevel[]; // 降序
  asks: OrderBookLevel[]; // 升序
  ts: number;
}

export interface FundingRate {
  exchange: string;
  symbol: string;
  rate: number; // 每 8 小时或 1 小时，视交易所
  ts: number;
}

export interface Ticker {
  exchange: string;
  symbol: string;
  bid: number;
  ask: number;
  ts: number;
}

export interface ExchangeConnector {
  id: string; // binance-spot / okx-perp / backpack-spot
  name: string;
  market: Market;

  connect(): Promise<void>;
  disconnect(): Promise<void>;

  // 行情订阅（可选）
  subscribeTrades?(symbols: string[], onTick: (t: TradeTick) => void): Promise<void>;
  subscribeOrderBook?(symbols: string[], onSnap: (ob: OrderBookSnapshot) => void): Promise<void>;
  subscribeTicker?(symbols: string[], onTick: (t: Ticker) => void): Promise<void>;

  // 衍生品数据（可选）
  getFundingRate?(symbol: string): Promise<FundingRate | null>;

  // 交易（占位符）
  createOrder?(params: CreateOrderParams): Promise<OrderResult>;
  cancelOrder?(params: CancelOrderParams): Promise<boolean>;
}

export interface CreateOrderParams {
  symbol: string;
  side: 'buy' | 'sell' | 'long' | 'short';
  type: 'limit' | 'market' | 'ioc' | 'fok';
  price?: number;
  qty: number;
  clientId?: string;
}

export interface OrderResult {
  orderId: string;
  status: 'accepted' | 'rejected' | 'filled' | 'partial';
}
