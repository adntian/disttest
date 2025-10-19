export type OrderType = 'limit' | 'market' | 'ioc' | 'fok';

export interface SimOrderParams {
  type: OrderType;
  side: 'buy' | 'sell';
  price?: number;
  qty: number;
  midPrice?: number; // 用于 market/滑点模拟
  slippageBps?: number;
}

export interface SimOrderResult {
  filledQty: number;
  avgPrice: number;
  status: 'filled' | 'partial' | 'rejected';
}

export function simulateOrder(p: SimOrderParams): SimOrderResult {
  const slip = (p.slippageBps ?? 5) / 10000;
  if (p.type === 'market') {
    const mid = p.midPrice ?? p.price ?? 0;
    const px = p.side === 'buy' ? mid * (1 + slip) : mid * (1 - slip);
    return { filledQty: p.qty, avgPrice: px, status: 'filled' };
  }
  if (p.type === 'limit') {
    if (!p.price) return { filledQty: 0, avgPrice: 0, status: 'rejected' };
    return { filledQty: p.qty, avgPrice: p.price, status: 'filled' };
  }
  if (p.type === 'ioc') {
    if (!p.price) return { filledQty: 0, avgPrice: 0, status: 'rejected' };
    // 简化：IOC 立即成交 50%
    return { filledQty: p.qty * 0.5, avgPrice: p.price, status: 'partial' };
  }
  if (p.type === 'fok') {
    if (!p.price) return { filledQty: 0, avgPrice: 0, status: 'rejected' };
    // 简化：FOK 全部成交
    return { filledQty: p.qty, avgPrice: p.price, status: 'filled' };
  }
  return { filledQty: 0, avgPrice: 0, status: 'rejected' };
}
