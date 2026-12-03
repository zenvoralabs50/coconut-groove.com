import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name: String,
  price: Number,
  quantity: { type: Number, required: true, min: 1 },
  image: String,
  portion: String,
  customizations: [String],
  instructions: String
}, { _id: false });

const schema = new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true },
  customer: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, default: '' },
    address: { type: String, default: '' },
    area: { type: String, default: '' },
    instructions: { type: String, default: '' }
  },
  orderType: { type: String, enum: ['delivery', 'pickup'], required: true },
  paymentMethod: { type: String, enum: ['cod', 'bank', 'online'], required: true },
  items: [itemSchema],
  subtotal: { type: Number, required: true },
  deliveryCharge: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  couponCode: { type: String, default: '' },
  taxAmount: { type: Number, default: 0 },
  taxes: [{ name: String, type: String, value: Number, amount: Number }],
  total: { type: Number, required: true },
  status: {
    type: String,
    enum: ['received', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'],
    default: 'received'
  },
  estimatedDelivery: { type: String, default: '' }
}, { timestamps: true });

export default mongoose.model('Order', schema);
