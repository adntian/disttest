import mongoose, { Schema, Document } from 'mongoose';

export interface IStrategy extends Document {
  name: string; // 策略名称
  type: 'spot-spot' | 'spot-perp' | 'perp-perp';
  params: Record<string, any>; // zod 校验在业务层
  enabled: boolean;
  createdAt: Date;
}

const StrategySchema = new Schema<IStrategy>({
  name: { type: String, required: true },
  type: { type: String, enum: ['spot-spot', 'spot-perp', 'perp-perp'], required: true },
  params: { type: Object, default: {} },
  enabled: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

export const Strategy = mongoose.model<IStrategy>('Strategy', StrategySchema);
