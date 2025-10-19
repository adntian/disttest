import mongoose, { Schema, Document } from 'mongoose';

export interface ISystemEvent extends Document {
  type: string;
  payload: Record<string, any>;
  createdAt: Date;
}

const SystemEventSchema = new Schema<ISystemEvent>({
  type: { type: String, required: true, index: true },
  payload: { type: Object, default: {} },
  createdAt: { type: Date, default: Date.now }
});

export const SystemEvent = mongoose.model<ISystemEvent>('SystemEvent', SystemEventSchema);
