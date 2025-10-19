/*
  启动入口：
  - 读取环境变量
  - 交互式输入主密钥（用于解密机密字段）
  - 初始化数据库、缓存、日志、HTTP API 与引擎
*/
import 'dotenv/config';
import readline from 'readline';
import { createServer } from './api/server';
import { logger } from './logging/logger';
import { connectMongo } from './database/mongo';
import { connectRedis } from './database/redis';
import { keystore } from './security/keystore';
import { MarketDataHub } from './core/market/MarketDataHub';
import { StrategyRegistry } from './core/strategy/StrategyRegistry';
import { ArbitrageEngine } from './core/strategy/ArbitrageEngine';
import { ExecutionEngine } from './core/execution/ExecutionEngine';
import { RiskManager } from './core/risk/RiskManager';
import { SystemEvents } from './core/events';
import { initNotifications } from './notifications';
import { AutoCalibrator } from './core/strategy/AutoCalibrator';

async function promptMasterKey(): Promise<string> {
  const fromEnv = process.env.MASTER_KEY;
  if (fromEnv && fromEnv.length >= 16) {
    logger.warn('检测到环境变量 MASTER_KEY，开发/测试用途。生产环境请使用交互式输入。');
    return fromEnv;
  }
  return await new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.question('请输入解密密码（MASTER_KEY）：', (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function main() {
  try {
    const masterKey = await promptMasterKey();
    await keystore.init(masterKey);

    await connectMongo();
    await connectRedis();

    const marketHub = new MarketDataHub();
    const risk = new RiskManager();
    const exec = new ExecutionEngine(risk);
    const strategies = new StrategyRegistry();
    const arb = new ArbitrageEngine(marketHub, strategies, exec, risk);

    const app = await createServer({ marketHub, arb, strategies, risk, exec });

    // 初始化通知订阅
    initNotifications();

    // 自动校正（动态调整策略参数）
    const calibrator = new AutoCalibrator(marketHub, strategies);
    calibrator.start();

    const port = Number(process.env.PORT || 3000);
    app.listen(port, () => {
      logger.info({ port }, 'HTTP 服务已启动');
      SystemEvents.emit('system:start', { port });
    });
  } catch (err) {
    logger.error({ err }, '启动失败');
    process.exit(1);
  }
}

main();
