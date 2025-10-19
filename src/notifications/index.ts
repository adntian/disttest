import { SystemEvents } from '../core/events';
import { logger } from '../logging/logger';
import { WebhookNotifier } from './Notifier';
import { TelegramNotifier } from './TelegramNotifier';
import { FeishuNotifier } from './FeishuNotifier';
import { DingTalkNotifier } from './DingTalkNotifier';

export function initNotifications() {
  const notifiers: any[] = [];
  if (process.env.WEBHOOK_URL) notifiers.push(new WebhookNotifier(process.env.WEBHOOK_URL));
  if (process.env.TG_BOT_TOKEN && process.env.TG_CHAT_ID) notifiers.push(new TelegramNotifier(process.env.TG_BOT_TOKEN, process.env.TG_CHAT_ID));
  if (process.env.FEISHU_WEBHOOK) notifiers.push(new FeishuNotifier(process.env.FEISHU_WEBHOOK));
  if (process.env.DINGTALK_WEBHOOK) notifiers.push(new DingTalkNotifier(process.env.DINGTALK_WEBHOOK));

  if (notifiers.length === 0) {
    logger.warn('未配置通知通道');
    return;
  }

  const broadcast = async (title: string, message: string, level: 'info' | 'warn' | 'error' = 'info', data?: any) => {
    for (const n of notifiers) {
      try { await n.send({ level, title, message, data }); } catch {}
    }
  };

  SystemEvents.on('system:start', ({ port }) => broadcast('系统启动', `HTTP 端口 ${port}`));
  SystemEvents.on('exec:filled', ({ plan, pnl }) => broadcast('套利成交', `净收益: ${pnl.toFixed(8)}`, 'info', { plan, pnl }));
}
