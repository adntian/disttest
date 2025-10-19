import axios from 'axios';
import { Notifier, Notification } from './Notifier';

export class FeishuNotifier extends Notifier {
  constructor(private webhook: string) { super(); }
  async send(n: Notification): Promise<void> {
    const payload = { msg_type: 'text', content: { text: `${n.level.toUpperCase()} ${n.title}\n${n.message}` } };
    await axios.post(this.webhook, payload).catch(() => {});
  }
}
