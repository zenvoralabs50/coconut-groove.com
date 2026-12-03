// End-to-end smoke test using an in-memory MongoDB.
// Run: node src/smoke-test.js
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { app } from './index.js';
import Admin from './models/Admin.js';
import Category from './models/Category.js';
import Product from './models/Product.js';
import Coupon from './models/Coupon.js';

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_secret_1234567890';
process.env.ADMIN_EMAIL = 'admin@coconutgrove.com';
process.env.ADMIN_PASSWORD = 'TestPass123!';
process.env.ADMIN_NAME = 'Test Admin';

const base = 'http://127.0.0.1:5055';
const req = async (path, opts = {}, token) => {
  const headers = { 'Content-Type': 'application/json', ...(opts.headers||{}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(base + path, { ...opts, headers });
  const data = await res.json().catch(()=> ({}));
  return { status: res.status, data };
};
const assert = (cond, msg) => { if (!cond) throw new Error('ASSERT: ' + msg); };

async function seed() {
  await Promise.all([Product.deleteMany({}), Category.deleteMany({}), Coupon.deleteMany({}), Admin.deleteMany({})]);
  const cats = await Category.insertMany([
    { name:'BBQ', slug:'bbq', order:1, active:true },
    { name:'Burgers', slug:'burgers', order:2, active:true },
    { name:'Drinks', slug:'drinks', order:3, active:true }
  ]);
  await Product.insertMany([
    { name:'Malai Boti', description:'Tasty', price:1650, image:'x', category:cats[0]._id, popular:true, available:true },
    { name:'Smash Burger', description:'Juicy', price:1190, image:'x', category:cats[1]._id, popular:true, available:true }
  ]);
  await Coupon.create({ code:'GROVE10', type:'percent', value:10, active:true });
  await Admin.create({ name: process.env.ADMIN_NAME, email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD });
}

async function run() {
  const mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await seed();
  const server = app.listen(5055);
  try {
    let r = await req('/api/health'); assert(r.data.ok, 'health');
    r = await req('/api/categories'); assert(Array.isArray(r.data) && r.data.length >= 3, 'categories');
    r = await req('/api/products?category=bbq'); assert(r.data.length === 1 && r.data[0].name === 'Malai Boti', 'filter by category');
    r = await req('/api/products'); const prod = r.data[0]; assert(prod && prod._id, 'products');
    r = await req('/api/auth/login', { method:'POST', body: JSON.stringify({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }) });
    assert(r.data.token, 'admin login ' + JSON.stringify(r.data)); const token = r.data.token;
    r = await req('/api/orders', { method:'POST', body: JSON.stringify({
      customer:{ name:'Ali', phone:'03001234567', email:'a@b.com', address:'Street 1', area:'DHA', instructions:'' },
      orderType:'delivery', paymentMethod:'cod', couponCode:'GROVE10',
      items:[{ product: prod._id, name: prod.name, price: prod.price, quantity:2, image:'x' }]
    })});
    assert(r.status === 201 && r.data.orderNumber, 'create order ' + JSON.stringify(r.data)); const order = r.data;
    console.log('Order created:', order.orderNumber, 'total', order.total);
    r = await req(`/api/orders/track?orderNumber=${encodeURIComponent(order.orderNumber)}&phone=03001234567`);
    assert(r.data.orderNumber === order.orderNumber, 'track order');
    r = await req('/api/orders', {}, token); assert(r.data.length >= 1, 'admin orders');
    r = await req(`/api/orders/${order._id}/status`, { method:'PATCH', body: JSON.stringify({ status:'confirmed' }) }, token);
    assert(r.data.status === 'confirmed', 'update status');
    r = await req('/api/products', { method:'POST', body: JSON.stringify({ name:'New Kebab', description:'New', price:999, category: (await req('/api/categories')).data[0]._id, image:'x', available:true, newArrival:true }) }, token);
    assert(r.status === 201, 'add product'); const newId = r.data._id;
    r = await req('/api/products'); assert(r.data.some(p=>p._id===newId), 'new product visible');
    r = await req('/api/dashboard', {}, token); assert(r.data.totalOrders >= 1, 'dashboard');
    console.log('ALL SMOKE TESTS PASSED');
  } finally {
    server.close();
    await mongoose.disconnect();
    await mongod.stop();
  }
}

run().catch((e) => { console.error(e); process.exit(1); });
