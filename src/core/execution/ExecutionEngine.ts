import { DualLegPlan } from './Order';
import { logger } from '../../logging/logger';
import { SystemEvents } from '../events';

// 执行层：此处默认模拟执行，生产中应调用交易所签名下单
export class ExecutionEngine {
  constructor(private risk: any) {}

  simulateDualLeg(plan: DualLegPlan) {
    const gross = plan.side === 'sell'
      ? plan.primaryPx - plan.hedgePx
      : plan.hedgePx - plan.primaryPx;
    const pnl = gross * plan.qty;
    const fees = (plan.primaryPx + plan.hedgePx) * plan.qty * 0.0004; // 假设万4*2
    const net = pnl - fees;
    logger.info({ plan, pnl: net }, '模拟双腿执行');
    SystemEvents.emit('exec:filled', { plan, pnl: net, fees });
  }
}
