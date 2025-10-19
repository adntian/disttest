import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';
import { logger } from '../logging/logger';
import { MarketDataHub } from '../core/market/MarketDataHub';
import { ArbitrageEngine } from '../core/strategy/ArbitrageEngine';
import { StrategyRegistry } from '../core/strategy/StrategyRegistry';
import { RiskManager } from '../core/risk/RiskManager';
import { ExecutionEngine } from '../core/execution/ExecutionEngine';
import { createAuthRouter } from './routes/auth';
import { createEngineRouter } from './routes/engine';
import { createMarketRouter } from './routes/market';
import { createExchangesRouter } from './routes/exchanges';
import { createStrategiesRouter } from './routes/strategies';
import { createTradesRouter } from './routes/trades';
import path from 'path';

export interface ServerDeps {
  marketHub: MarketDataHub;
  arb: ArbitrageEngine;
  strategies: StrategyRegistry;
  risk: RiskManager;
  exec: ExecutionEngine;
}

export async function createServer(deps: ServerDeps) {
  const app = express();
  app.use(helmet());
  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json());
  app.use(cookieParser());
  app.use(rateLimit({ windowMs: 60_000, max: 600 }));

  // 路由
  app.get('/health', (req, res) => res.json({ ok: true }));
  app.use('/api/auth', createAuthRouter());
  app.use('/api/engine', createEngineRouter(deps));
  app.use('/api/market', createMarketRouter(deps));
  app.use('/api/exchanges', createExchangesRouter());
  app.use('/api/strategies', createStrategiesRouter(deps));
  app.use('/api/trades', createTradesRouter());

  // 静态页面（Web 控制台）
  const publicDir = path.join(__dirname, '../public');
  app.use(express.static(publicDir));

  // 错误处理
  app.use((err: any, req: any, res: any, next: any) => {
    logger.error({ err }, 'HTTP 错误');
    res.status(500).json({ error: 'server_error' });
  });

  return app;
}
