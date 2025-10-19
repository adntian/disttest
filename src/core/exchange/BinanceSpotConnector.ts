import WebSocket from 'ws';
import { BaseConnector } from './BaseConnector';
import { Ticker, TradeTick, OrderBookSnapshot } from '../types';
import { logger } from '../../logging/logger';

// 简化实现：订阅 ticker 与 trade；无需 API Key
export class BinanceSpotConnector extends BaseConnector {
  private sockets: WebSocket[] = [];

  constructor() {
    super('binance-spot', 'Binance Spot', 'spot');
  }

  async connect() { this.connected = true; }
  async disconnect() {
    this.connected = false;
    for (const s of this.sockets) try { s.close(); } catch {}
    this.sockets = [];
  }

  async subscribeTrades(symbols: string[], onTick: (t: TradeTick) => void) {
    for (const s of symbols) {
      const stream = s.toLowerCase() + '@trade';
      const url = `wss://stream.binance.com:9443/ws/${stream}`;
      const ws = new WebSocket(url);
      ws.on('open', () => logger.info({ s }, 'Binance trade 连接已建立'));
      ws.on('message', (raw) => {
        try {
          const d = JSON.parse(String(raw));
          const t: TradeTick = {
            exchange: 'binance',
            symbol: s,
            price: parseFloat(d.p),
            qty: parseFloat(d.q),
            side: d.m ? 'sell' : 'buy',
            ts: d.T
          };
          onTick(t);
        } catch (err) { logger.warn({ err }, '解析 trade 消息失败'); }
      });
      ws.on('error', (err) => logger.error({ err }, 'Binance trade 连接错误'));
      ws.on('close', () => logger.warn({ s }, 'Binance trade 连接关闭'));
      this.sockets.push(ws);
    }
  }

  async subscribeTicker(symbols: string[], onTick: (t: Ticker) => void) {
    for (const s of symbols) {
      const stream = s.toLowerCase() + '@bookTicker';
      const url = `wss://stream.binance.com:9443/ws/${stream}`;
      const ws = new WebSocket(url);
      ws.on('open', () => logger.info({ s }, 'Binance ticker 连接已建立'));
      ws.on('message', (raw) => {
        try {
          const d = JSON.parse(String(raw));
          const t: Ticker = {
            exchange: 'binance',
            symbol: s,
            bid: parseFloat(d.b),
            ask: parseFloat(d.a),
            ts: d.T || Date.now()
          };
          onTick(t);
        } catch (err) { logger.warn({ err }, '解析 ticker 消息失败'); }
      });
      ws.on('error', (err) => logger.error({ err }, 'Binance ticker 连接错误'));
      ws.on('close', () => logger.warn({ s }, 'Binance ticker 连接关闭'));
      this.sockets.push(ws);
    }
  }

  async subscribeOrderBook(symbols: string[], onSnap: (ob: OrderBookSnapshot) => void) {
    for (const s of symbols) {
      const stream = s.toLowerCase() + '@depth5@100ms';
      const url = `wss://stream.binance.com:9443/ws/${stream}`;
      const ws = new WebSocket(url);
      ws.on('open', () => logger.info({ s }, 'Binance depth 连接已建立'));
      ws.on('message', (raw) => {
        try {
          const d = JSON.parse(String(raw));
          const ob: OrderBookSnapshot = {
            exchange: 'binance',
            symbol: s,
            bids: (d.b || d.bids || []).map((x: [string, string]) => ({ price: parseFloat(x[0]), qty: parseFloat(x[1]) })),
            asks: (d.a || d.asks || []).map((x: [string, string]) => ({ price: parseFloat(x[0]), qty: parseFloat(x[1]) })),
            ts: d.T || Date.now(),
          };
          onSnap(ob);
        } catch (err) { logger.warn({ err }, '解析 depth 消息失败'); }
      });
      ws.on('error', (err) => logger.error({ err }, 'Binance depth 连接错误'));
      ws.on('close', () => logger.warn({ s }, 'Binance depth 连接关闭'));
      this.sockets.push(ws);
    }
  }
}
