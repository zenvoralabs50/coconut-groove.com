import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  type: { type: String, enum: ['percent', 'fixed'], required: true },
  value: { type: Number, required: true, min: 0 },
  active: { type: Boolean, default: true },
  appliesTo: { type: String, enum: ['all', 'delivery', 'pickup'], default: 'all' }
}, { timestamps: true });

export default mongoose.model('Tax', schema);
