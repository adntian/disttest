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

  // 简易 SSE（实时事件：套利机会/成交等）
  r.get('/events', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.flushHeaders?.();

    const onOpp = (d: any) => res.write(`event: opportunity\ndata: ${JSON.stringify(d)}\n\n`);
    const onExec = (d: any) => res.write(`event: exec\ndata: ${JSON.stringify(d)}\n\n`);
    deps.arb.on('arb:opportunity', onOpp);
    // 直接从进程事件读取
    const { SystemEvents } = require('../../core/events');
    SystemEvents.on('exec:filled', onExec);

    req.on('close', () => {
      deps.arb.off('arb:opportunity', onOpp);
      SystemEvents.off('exec:filled', onExec);
    });
  });

  return r;
}
