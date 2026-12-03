import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  price: { type: Number, required: true, min: 0 },
  image: { type: String, default: '' },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  popular: { type: Boolean, default: false },
  newArrival: { type: Boolean, default: false },
  available: { type: Boolean, default: true },
  dietary: [{ type: String }],
  customizations: [{ name: String, options: [{ label: String, price: Number }] }],
  portions: [{ label: String, price: Number }]
}, { timestamps: true });

schema.index({ name: 'text', description: 'text' });

export default mongoose.model('Product', schema);
