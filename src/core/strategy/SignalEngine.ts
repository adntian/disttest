import { EventEmitter } from 'events';
import { Ticker, TradeTick, OrderBookSnapshot } from '../types';
import { obImbalance } from '../utils/math';

// 将实时行情转换为可用信号（简化版）
export class SignalEngine extends EventEmitter {
  private lastTicks: Map<string, Ticker> = new Map();
  constructor() { super(); this.setMaxListeners(100); }

  onTicker(t: Ticker) {
    this.lastTicks.set(t.exchange + ':' + t.symbol, t);
    // 价格动量/斜率简化：与上一价差
    const key = t.exchange + ':' + t.symbol;
    const prev = this.lastTicks.get(key);
    const momentum = prev ? (t.ask + t.bid)/2 - (prev.ask + prev.bid)/2 : 0;
    this.emit('signal:ticker', { ...t, momentum });
  }

  onOrderBook(ob: OrderBookSnapshot) {
    const imb = obImbalance(ob.bids, ob.asks);
    this.emit('signal:orderbook', { ...ob, imbalance: imb });
  }

  onTrade(tr: TradeTick) {
    this.emit('signal:trade', tr);
  }
}
