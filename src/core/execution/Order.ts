export type OrderSide = 'buy' | 'sell' | 'long' | 'short';

export interface DualLegPlan {
  primary: string; // 主交易所 id
  hedge: string;   // 对冲交易所 id
  sym: string;
  side: 'buy' | 'sell';
  qty: number;
  primaryPx: number;
  hedgePx: number;
}
