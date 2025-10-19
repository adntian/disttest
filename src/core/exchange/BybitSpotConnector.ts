import WebSocket from 'ws';
import { BaseConnector } from './BaseConnector';
import { Ticker, TradeTick, OrderBookSnapshot } from '../types';
import { logger } from '../../logging/logger';

// Bybit Spot 公开行情（V5 WS）：tickers / publicTrade / bookticker
// 文档参考：https://bybit-exchange.github.io/docs/v5/ws/connect
export class BybitSpotConnector extends BaseConnector {
  private sockets: WebSocket[] = [];
  constructor() { super('bybit-spot', 'Bybit Spot', 'spot'); }

  async connect() { this.connected = true; }
  async disconnect() {
    this.connected = false;
    for (const s of this.sockets) try { s.close(); } catch {}
    this.sockets = [];
  }

  async subscribeTicker(symbols: string[], onTick: (t: Ticker) => void) {
    for (const s of symbols) {
      const ws = new WebSocket('wss://stream.bybit.com/v5/public/spot');
      ws.on('open', () => {
        const sub = { op: 'subscribe', args: [`tickers.${s}`] };
        ws.send(JSON.stringify(sub));
        logger.info({ s }, 'Bybit ticker 订阅已发送');
      });
      ws.on('message', (raw) => {
        try {
          const d = JSON.parse(String(raw));
          if (d.topic && d.topic.startsWith('tickers.')) {
            const it = d.data?.[0] || d.data;
            if (!it) return;
            const t: Ticker = {
              exchange: 'bybit',
              symbol: s,
              bid: parseFloat(it.bid1Price ?? it.bidPrice ?? it.bestBidPrice ?? it.bid ?? '0'),
              ask: parseFloat(it.ask1Price ?? it.askPrice ?? it.bestAskPrice ?? it.ask ?? '0'),
              ts: Number(it.ts || it.timestamp || Date.now()),
            };
            if (Number.isFinite(t.bid) && Number.isFinite(t.ask)) onTick(t);
          }
        } catch (err) { /* ignore parse errors */ }
      });
      ws.on('error', (err) => logger.error({ err }, 'Bybit ticker 连接错误'));
      ws.on('close', () => logger.warn({ s }, 'Bybit ticker 连接关闭'));
      this.sockets.push(ws);
    }
  }

  async subscribeTrades(symbols: string[], onTick: (t: TradeTick) => void) {
    for (const s of symbols) {
      const ws = new WebSocket('wss://stream.bybit.com/v5/public/spot');
      ws.on('open', () => {
        const sub = { op: 'subscribe', args: [`publicTrade.${s}`] };
        ws.send(JSON.stringify(sub));
        logger.info({ s }, 'Bybit trades 订阅已发送');
      });
      ws.on('message', (raw) => {
        try {
          const d = JSON.parse(String(raw));
          if (d.topic && d.topic.startsWith('publicTrade.')) {
            const trades = d.data || [];
            for (const it of trades) {
              const t: TradeTick = {
                exchange: 'bybit',
                symbol: s,
                price: parseFloat(it.p || it.price),
                qty: parseFloat(it.v || it.qty || it.size || '0'),
                side: (it.S || it.side)?.toLowerCase() === 'sell' ? 'sell' : 'buy',
                ts: Number(it.T || it.time || Date.now()),
              };
              if (Number.isFinite(t.price) && Number.isFinite(t.qty)) onTick(t);
            }
          }
        } catch (err) {}
      });
      ws.on('error', (err) => logger.error({ err }, 'Bybit trade 连接错误'));
      ws.on('close', () => logger.warn({ s }, 'Bybit trade 连接关闭'));
      this.sockets.push(ws);
    }
  }

  async subscribeOrderBook(symbols: string[], onSnap: (ob: OrderBookSnapshot) => void) {
    for (const s of symbols) {
      const ws = new WebSocket('wss://stream.bybit.com/v5/public/spot');
      ws.on('open', () => {
        const sub = { op: 'subscribe', args: [`bookticker.${s}`] };
        ws.send(JSON.stringify(sub));
        logger.info({ s }, 'Bybit bookticker 订阅已发送');
      });
      ws.on('message', (raw) => {
        try {
          const d = JSON.parse(String(raw));
          if (d.topic && d.topic.startsWith('bookticker.')) {
            const it = d.data || {};
            const ob: OrderBookSnapshot = {
              exchange: 'bybit',
              symbol: s,
              bids: [{ price: parseFloat(it.bidPrice), qty: parseFloat(it.bidSize) }],
              asks: [{ price: parseFloat(it.askPrice), qty: parseFloat(it.askSize) }],
              ts: Number(it.timestamp || Date.now())
            };
            if (Number.isFinite(ob.bids[0]?.price) && Number.isFinite(ob.asks[0]?.price)) onSnap(ob);
          }
        } catch (err) {}
      });
      ws.on('error', (err) => logger.error({ err }, 'Bybit bookticker 连接错误'));
      ws.on('close', () => logger.warn({ s }, 'Bybit bookticker 连接关闭'));
      this.sockets.push(ws);
    }
  }
}
