import { DualLegPlan } from './Order';
import { logger } from '../../logging/logger';
import { SystemEvents } from '../events';
import { ArbTrade } from '../../models/ArbTrade';

// 执行层：此处默认模拟执行，生产中应调用交易所签名下单
export class ExecutionEngine {
  constructor(private risk: any) {}

  async simulateDualLeg(plan: DualLegPlan) {
    const gross = plan.side === 'sell'
      ? plan.primaryPx - plan.hedgePx
      : plan.hedgePx - plan.primaryPx;
    const pnl = gross * plan.qty;
    const fees = (plan.primaryPx + plan.hedgePx) * plan.qty * 0.0004; // 假设万4*2
    const net = pnl - fees;
    logger.info({ plan, pnl: net }, '模拟双腿执行');
    SystemEvents.emit('exec:filled', { plan, pnl: net, fees });

    try {
      await new ArbTrade({
        strategy: 'simple-spread',
        legs: [
          { exchange: plan.primary, symbol: plan.sym, side: plan.side, price: plan.primaryPx, qty: plan.qty },
          { exchange: plan.hedge, symbol: plan.sym, side: plan.side === 'sell' ? 'buy' : 'sell', price: plan.hedgePx, qty: plan.qty },
        ],
        spread: Math.abs(gross) / Math.max(plan.primaryPx, 1e-9),
        fees,
        pnl: net,
        status: 'filled',
      }).save();
    } catch (e) {
      logger.warn({ e }, '保存套利记录失败');
    }
  }
}
