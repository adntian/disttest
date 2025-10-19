import mongoose, { Schema, Document } from 'mongoose';

export interface IArbLeg {
  exchange: string;
  symbol: string;
  side: 'buy' | 'sell' | 'long' | 'short';
  price: number;
  qty: number;
}

export interface IArbTrade extends Document {
  strategy: string;
  legs: IArbLeg[];
  spread: number; // 预测/实际点差
  fees: number;
  pnl: number;
  status: 'planned' | 'submitted' | 'partial' | 'filled' | 'failed' | 'cancelled';
  createdAt: Date;
}

const LegSchema = new Schema<IArbLeg>({
  exchange: { type: String, required: true },
  symbol: { type: String, required: true },
  side: { type: String, required: true },
  price: { type: Number, required: true },
  qty: { type: Number, required: true }
}, { _id: false });

const ArbTradeSchema = new Schema<IArbTrade>({
  strategy: { type: String, required: true },
  legs: { type: [LegSchema], required: true },
  spread: { type: Number, required: true },
  fees: { type: Number, default: 0 },
  pnl: { type: Number, default: 0 },
  status: { type: String, enum: ['planned', 'submitted', 'partial', 'filled', 'failed', 'cancelled'], default: 'planned' },
  createdAt: { type: Date, default: Date.now }
});

export const ArbTrade = mongoose.model<IArbTrade>('ArbTrade', ArbTradeSchema);
