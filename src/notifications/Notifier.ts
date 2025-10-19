import axios from 'axios';

export interface Notification {
  level: 'info' | 'warn' | 'error';
  title: string;
  message: string;
  data?: Record<string, any>;
}

export abstract class Notifier {
  abstract send(n: Notification): Promise<void>;
}

export class WebhookNotifier extends Notifier {
  constructor(private url: string) { super(); }
  async send(n: Notification) {
    await axios.post(this.url, n).catch(() => {});
  }
}
