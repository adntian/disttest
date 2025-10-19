import { Router } from 'express';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';

// Telegram 登录验证
// 前端通过 TG Login Widget 获取到的参数传到后端，后端校验哈希
function checkTelegramAuth(data: Record<string, string>, botToken: string): boolean {
  const authData = Object.keys(data)
    .filter(k => k !== 'hash')
    .sort()
    .map(k => `${k}=${data[k]}`)
    .join('\n');
  const secret = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
  const hash = crypto.createHmac('sha256', secret).update(authData).digest('hex');
  return hash === data.hash;
}

export function createAuthRouter() {
  const r = Router();

  r.post('/telegram', (req, res) => {
    const botToken = process.env.TG_BOT_TOKEN;
    if (!botToken) return res.status(400).json({ error: 'tg_not_configured' });
    const data = req.body as Record<string, string>;
    if (!data || !data.hash) return res.status(400).json({ error: 'invalid_payload' });
    if (!checkTelegramAuth(data, botToken)) return res.status(401).json({ error: 'invalid_signature' });

    const payload = { id: data.id, username: data.username, ts: Date.now() };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '7d' });
    res.cookie('token', token, { httpOnly: true, sameSite: 'lax', secure: false });
    res.json({ ok: true });
  });

  return r;
}
