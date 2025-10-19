import mongoose, { Schema, Document } from 'mongoose';
import { CipherPayload } from '../security/keystore';

export type ExchangeType = 'spot' | 'perp';

export interface IExchangeAccount extends Document {
  owner?: mongoose.Types.ObjectId;
  exchange: string; // backpack/binance/okx/bybit...
  type: ExchangeType;
  label?: string;
  apiKey?: CipherPayload; // 加密存储
  apiSecret?: CipherPayload; // 加密存储
  passphrase?: CipherPayload; // 某些平台需要
  enabled: boolean;
  createdAt: Date;
}

const PayloadSchema = new Schema<CipherPayload>({
  algo: { type: String, required: true },
  kdf: { type: String, required: true },
  kdfSalt: { type: String, required: true },
  iv: { type: String, required: true },
  authTag: { type: String, required: true },
  ciphertext: { type: String, required: true }
}, { _id: false });

const ExchangeAccountSchema = new Schema<IExchangeAccount>({
  owner: { type: Schema.Types.ObjectId, ref: 'User' },
  exchange: { type: String, required: true, index: true },
  type: { type: String, enum: ['spot', 'perp'], default: 'spot' },
  label: { type: String },
  apiKey: { type: PayloadSchema, required: false },
  apiSecret: { type: PayloadSchema, required: false },
  passphrase: { type: PayloadSchema, required: false },
  enabled: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

export const ExchangeAccount = mongoose.model<IExchangeAccount>('ExchangeAccount', ExchangeAccountSchema);
