import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { keystore } from '../../security/keystore';
import { ExchangeAccount } from '../../models/ExchangeAccount';

function mask(s?: string) { if (!s) return undefined; return s.length <= 4 ? '****' : s[0] + '***' + s[s.length-1]; }

export function createExchangesRouter() {
  const r = Router();
  r.use(requireAuth);

  r.get('/accounts', async (req, res) => {
    const list = await ExchangeAccount.find().lean();
    const masked = list.map((a: any) => ({
      _id: a._id,
      exchange: a.exchange,
      type: a.type,
      label: a.label,
      enabled: a.enabled,
      createdAt: a.createdAt,
      // 不返回机密密文；如需确认存在性，可返回占位符
      hasApiKey: !!a.apiKey,
      hasApiSecret: !!a.apiSecret
    }));
    res.json({ accounts: masked });
  });

  r.post('/accounts', async (req, res) => {
    const { exchange, type, label, apiKey, apiSecret, passphrase } = req.body || {};
    if (!exchange) return res.status(400).json({ error: 'exchange_required' });
    const doc: any = { exchange, type: type || 'spot', label, enabled: true };
    if (apiKey) doc.apiKey = await keystore.encrypt(String(apiKey));
    if (apiSecret) doc.apiSecret = await keystore.encrypt(String(apiSecret));
    if (passphrase) doc.passphrase = await keystore.encrypt(String(passphrase));
    const saved = await new ExchangeAccount(doc).save();
    res.json({ id: saved._id, exchange: saved.exchange, type: saved.type, label: saved.label, enabled: saved.enabled });
  });

  r.patch('/accounts/:id', async (req, res) => {
    const { id } = req.params;
    const { enabled, label } = req.body || {};
    const doc = await ExchangeAccount.findById(id);
    if (!doc) return res.status(404).json({ error: 'not_found' });
    if (typeof enabled === 'boolean') doc.enabled = enabled;
    if (typeof label === 'string') doc.label = label;
    await doc.save();
    res.json({ ok: true });
  });

  r.delete('/accounts/:id', async (req, res) => {
    const { id } = req.params;
    await ExchangeAccount.findByIdAndDelete(id);
    res.json({ ok: true });
  });

  return r;
}
