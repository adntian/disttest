import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { ServerDeps } from '../server';

export function createStrategiesRouter(deps: ServerDeps) {
  const r = Router();
  r.use(requireAuth);

  r.get('/', (req, res) => {
    res.json({ strategies: deps.strategies.list() });
  });

  r.post('/:id/params', (req, res) => {
    const id = req.params.id;
    const def = deps.strategies.get(id);
    if (!def) return res.status(404).json({ error: 'not_found' });
    try {
      const parsed = def.paramsSchema.parse(req.body || {});
      deps.strategies.setParams(id, parsed);
      res.json({ ok: true, params: deps.strategies.getParams(id) });
    } catch (e: any) {
      res.status(400).json({ error: 'invalid_params', details: e?.errors || String(e) });
    }
  });

  return r;
}
