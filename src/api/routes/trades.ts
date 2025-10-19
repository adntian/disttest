import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { ArbTrade } from '../../models/ArbTrade';

export function createTradesRouter() {
  const r = Router();
  r.use(requireAuth);

  r.get('/', async (req, res) => {
    const limit = Math.min(200, Math.max(1, Number(req.query.limit || 50)));
    const list = await ArbTrade.find().sort({ createdAt: -1 }).limit(limit).lean();
    res.json({ trades: list });
  });

  return r;
}
