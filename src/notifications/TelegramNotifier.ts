import axios from 'axios';
import { Notifier, Notification } from './Notifier';

// 通过 Telegram Bot 发送消息（sendMessage）
export class TelegramNotifier extends Notifier {
  constructor(private botToken: string, private chatId: string) { super(); }
  async send(n: Notification): Promise<void> {
    const text = `【${n.level.toUpperCase()}】${n.title}\n${n.message}`;
    const url = `https://api.telegram.org/bot${this.botToken}/sendMessage`;
    await axios.post(url, { chat_id: this.chatId, text, parse_mode: 'HTML' }).catch(() => {});
  }
}
