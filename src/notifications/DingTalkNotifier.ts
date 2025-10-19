import axios from 'axios';
import { Notifier, Notification } from './Notifier';

export class DingTalkNotifier extends Notifier {
  constructor(private webhook: string) { super(); }
  async send(n: Notification): Promise<void> {
    const payload = { msgtype: 'text', text: { content: `${n.level.toUpperCase()} ${n.title}\n${n.message}` } };
    await axios.post(this.webhook, payload).catch(() => {});
  }
}
