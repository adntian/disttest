import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { ServerDeps } from '../server';

export function createEngineRouter(deps: ServerDeps) {
  const r = Router();

  r.use(requireAuth);

  r.post('/start', (req, res) => {
    deps.arb.start();
    res.json({ running: true });
  });
  r.post('/stop', (req, res) => {
    deps.arb.stop();
    res.json({ running: false });
  });
  r.get('/status', (req, res) => {
    res.json({ running: deps.arb.isRunning() });
  });

  return r;
}
