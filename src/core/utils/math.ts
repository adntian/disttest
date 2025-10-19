export function calcSpread(bidA: number, askB: number) {
  return (bidA - askB) / askB; // 相对价差
}

export function obImbalance(bids: {price:number;qty:number}[], asks: {price:number;qty:number}[]) {
  const b = bids.slice(0, 5).reduce((s, x) => s + x.qty, 0);
  const a = asks.slice(0, 5).reduce((s, x) => s + x.qty, 0);
  if (b + a === 0) return 0;
  return (b - a) / (b + a);
}
