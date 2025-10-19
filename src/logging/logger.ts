import pino from 'pino';

// 脱敏关键字段
const redactions = [
  'req.headers.authorization',
  'req.body.password',
  'req.body.apiKey',
  'req.body.apiSecret',
  'apiKey',
  'apiSecret',
  'secret',
  'token',
];

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  redact: redactions,
  transport: process.env.NODE_ENV === 'production' ? undefined : {
    target: 'pino-pretty',
    options: { colorize: true, singleLine: true }
  }
});
