import { z } from 'zod';

export type StrategyDef = {
  id: string;
  name: string;
  type: 'spot-spot' | 'spot-perp' | 'perp-perp';
  paramsSchema: z.ZodTypeAny;
  defaultParams: Record<string, any>;
};

export class StrategyRegistry {
  private registry: Map<string, StrategyDef> = new Map();
  private overrides: Map<string, Record<string, any>> = new Map();
  constructor() {
    this.register({
      id: 'simple-spread',
      name: '简单点差套利',
      type: 'spot-spot',
      paramsSchema: z.object({
        symbols: z.array(z.string()), // e.g., ['BTCUSDT']
        primary: z.string().default('backpack-spot'),
        hedgers: z.array(z.string()).default(['binance-spot']),
        minSpread: z.number().default(0.0005), // 0.05%
        maxQty: z.number().default(0.001),
      }),
      defaultParams: {
        symbols: ['BTCUSDT'],
        primary: 'backpack-spot',
        hedgers: ['binance-spot'],
        minSpread: 0.0005,
        maxQty: 0.001,
      }
    });

    this.register({
      id: 'funding-basis',
      name: '资金费率套利（现货↔永续）',
      type: 'spot-perp',
      paramsSchema: z.object({
        symbols: z.array(z.string()).default(['BTCUSDT']),
        spotEx: z.string().default('binance-spot'),
        perpEx: z.string().default('okx-perp'),
        minAnnualized: z.number().default(0.05), // 年化 5%
        maxQty: z.number().default(0.001)
      }),
      defaultParams: {
        symbols: ['BTCUSDT'],
        spotEx: 'binance-spot',
        perpEx: 'okx-perp',
        minAnnualized: 0.05,
        maxQty: 0.001
      }
    });
  }

  register(def: StrategyDef) { this.registry.set(def.id, def); }

  list() { return Array.from(this.registry.values()).map(d => ({ ...d, params: this.getParams(d.id) })); }

  get(id: string) { return this.registry.get(id); }

  setParams(id: string, params: Record<string, any>) { this.overrides.set(id, params); }

  getParams(id: string) {
    const def = this.registry.get(id);
    if (!def) return {};
    return { ...def.defaultParams, ...(this.overrides.get(id) || {}) };
  }
}
