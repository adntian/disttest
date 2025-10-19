// 常用指标实现（简化版），适合低延迟在线计算

export class EMA {
  private alpha: number;
  private value: number | null = null;
  constructor(period: number) {
    this.alpha = 2 / (period + 1);
  }
  update(price: number): number {
    if (this.value === null) this.value = price;
    else this.value = this.alpha * price + (1 - this.alpha) * this.value;
    return this.value;
  }
}

export class SMA {
  private buf: number[] = [];
  private sum = 0;
  constructor(private period: number) {}
  update(price: number): number {
    this.buf.push(price); this.sum += price;
    if (this.buf.length > this.period) this.sum -= this.buf.shift()!;
    return this.sum / this.buf.length;
  }
}

export class RSI {
  private gain = 0;
  private loss = 0;
  private last: number | null = null;
  private alpha: number;
  constructor(period = 14) { this.alpha = 1 / period; }
  update(price: number): number {
    if (this.last === null) { this.last = price; return 50; }
    const diff = price - this.last; this.last = price;
    const g = Math.max(0, diff), l = Math.max(0, -diff);
    this.gain = this.gain === 0 ? g : this.gain * (1 - this.alpha) + g * this.alpha;
    this.loss = this.loss === 0 ? l : this.loss * (1 - this.alpha) + l * this.alpha;
    const rs = this.loss === 0 ? 100 : this.gain / this.loss;
    return 100 - 100 / (1 + rs);
  }
}

export class MACD {
  private emaFast: EMA; private emaSlow: EMA; private signal: EMA;
  constructor(fast = 12, slow = 26, signal = 9) {
    this.emaFast = new EMA(fast); this.emaSlow = new EMA(slow); this.signal = new EMA(signal);
  }
  update(price: number) {
    const fast = this.emaFast.update(price);
    const slow = this.emaSlow.update(price);
    const macd = fast - slow;
    const signal = this.signal.update(macd);
    const hist = macd - signal;
    return { macd, signal, hist };
  }
}

export class VWAP {
  private pv = 0; private vol = 0;
  update(price: number, volume: number) {
    this.pv += price * volume; this.vol += volume; return this.pv / Math.max(this.vol, 1e-9);
  }
}

export class ATR {
  private trSma: SMA;
  private prevClose: number | null = null;
  constructor(period = 14) { this.trSma = new SMA(period); }
  update(high: number, low: number, close: number) {
    const prev = this.prevClose ?? close;
    const tr = Math.max(high - low, Math.abs(high - prev), Math.abs(low - prev));
    this.prevClose = close;
    return this.trSma.update(tr);
  }
}
