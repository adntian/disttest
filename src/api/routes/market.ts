import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { ServerDeps } from '../server';

export function createMarketRouter(deps: ServerDeps) {
  const r = Router();
  r.use(requireAuth);

  r.get('/connectors', (req, res) => {
    res.json({ connectors: deps.marketHub.listConnectors() });
  });

  r.post('/start', async (req, res) => {
    // body: { symbolMap: { 'binance-spot': ['BTCUSDT'] } }
    const { symbolMap } = req.body || {};
    await deps.marketHub.start(symbolMap || { 'binance-spot': ['BTCUSDT'] });
    res.json({ ok: true });
  });

  r.get('/metrics', (req, res) => {
    res.json({ metrics: Object.fromEntries(deps.marketHub.metrics) });
  });

  // 简易 SSE（实时事件：套利机会等）
  r.get('/events', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.flushHeaders?.();

    const onOpp = (d: any) => res.write(`event: opportunity\ndata: ${JSON.stringify(d)}\n\n`);
    deps.arb.on('arb:opportunity', onOpp);

    req.on('close', () => {
      deps.arb.off('arb:opportunity', onOpp);
    });
  });

  return r;
}
