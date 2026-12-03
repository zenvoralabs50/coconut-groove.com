import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api, fmtPKR } from '../api';
import { useCart } from '../context/CartContext';

export default function Checkout() {
  const { items, subtotal, clear, orderType, setOrderType } = useCart();
  const nav = useNavigate();
  const loc = useLocation();
  const initialType = loc.state?.orderType || orderType || 'delivery';
  const [form, setForm] = useState({ name:'', phone:'', email:'', address:'', area:'', instructions:'', orderType: initialType, paymentMethod:'cod' });
  const [submitting, setSubmitting] = useState(false);
  const [taxes, setTaxes] = useState([]);
  const couponCode = loc.state?.coupon || '';
  const discountPreview = loc.state?.discount || 0;
  const delivery = form.orderType === 'delivery' ? 200 : 0;
  const taxableBase = Math.max(0, subtotal + delivery - discountPreview);
  const taxLines = taxes.map(t => ({ ...t, amount: t.type === 'percent' ? Math.round(taxableBase * (Number(t.value) / 100)) : Math.round(Number(t.value) || 0) }));
  const taxAmount = taxLines.reduce((s, t) => s + t.amount, 0);
  const total = Math.max(0, taxableBase + taxAmount);

  useEffect(() => {
    api.get(`/api/taxes/active?orderType=${encodeURIComponent(form.orderType)}`).then(setTaxes).catch(()=>setTaxes([]));
  }, [form.orderType]);

  useEffect(() => { setOrderType(form.orderType); }, [form.orderType, setOrderType]);

  const set = (k,v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    if (!items.length) return toast.error('Your cart is empty');
    if (!form.name || !form.phone) return toast.error('Name and phone are required');
    if (form.orderType === 'delivery' && !form.address) return toast.error('Delivery address is required');
    setSubmitting(true);
    try {
      const order = await api.post('/api/orders', {
        customer: { name: form.name, phone: form.phone, email: form.email, address: form.address, area: form.area, instructions: form.instructions },
        orderType: form.orderType,
        paymentMethod: form.paymentMethod,
        couponCode,
        items: items.map(i => ({ product: i.product, name: i.name, price: i.price, quantity: i.quantity, image: i.image, portion: i.portion, customizations: i.customizations, instructions: i.instructions }))
      });
      clear();
      nav('/order-success', { state: { order } });
    } catch (err) { toast.error(err.message); }
    finally { setSubmitting(false); }
  };

  if (!items.length) return <div className="container-page py-16 text-center">Your cart is empty. <button onClick={()=>nav('/menu')} className="text-gold underline">Go to menu</button></div>;

  return (
    <div className="container-page py-10">
      <h1 className="font-display text-3xl">Checkout</h1>
      <form onSubmit={submit} className="mt-8 grid gap-8 lg:grid-cols-[1fr,380px]">
        <div className="card space-y-4 p-5">
          <h2 className="font-display text-xl">Customer Information</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Full Name *</label><input className="input" value={form.name} onChange={e=>set('name',e.target.value)} required /></div>
            <div><label className="label">Phone Number *</label><input className="input" value={form.phone} onChange={e=>set('phone',e.target.value)} required /></div>
          </div>
          <div><label className="label">Email</label><input type="email" className="input" value={form.email} onChange={e=>set('email',e.target.value)} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Delivery Address {form.orderType==='delivery'&&'*'}</label><input className="input" value={form.address} onChange={e=>set('address',e.target.value)} /></div>
            <div><label className="label">Area</label><input className="input" value={form.area} onChange={e=>set('area',e.target.value)} /></div>
          </div>
          <div><label className="label">Order Instructions</label><textarea className="input" rows={2} value={form.instructions} onChange={e=>set('instructions',e.target.value)} /></div>

          <h3 className="pt-2 font-semibold">Order Type</h3>
          <div className="flex flex-wrap gap-3">
            {[['pickup','Restaurant Pickup (Free)'],['delivery','Home Delivery (+PKR 200)']].map(([v,l])=> (
              <label key={v} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2 ${form.orderType===v?'border-grove-800 bg-grove-100':'border-grove-900/15'}`}>
                <input type="radio" name="orderType" checked={form.orderType===v} onChange={()=>set('orderType',v)} /> {l}
              </label>
            ))}
          </div>
          <h3 className="pt-2 font-semibold">Payment Method</h3>
          <div className="space-y-2">
            {[['cod','Cash on Delivery'],['bank','Bank Transfer'],['online','Online Payment']].map(([v,l])=> (
              <label key={v} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2 ${form.paymentMethod===v?'border-grove-800 bg-grove-100':'border-grove-900/15'}`}>
                <input type="radio" name="paymentMethod" checked={form.paymentMethod===v} onChange={()=>set('paymentMethod',v)} /> {l}
              </label>
            ))}
          </div>
          {form.paymentMethod === 'bank' && <p className="text-sm text-grove-900/70">Bank transfer details will be shared after order confirmation. (Configure your account details in the admin/process as needed.)</p>}
          {form.paymentMethod === 'online' && <p className="text-sm text-amber-700">Online payment requires a configured payment gateway integration. This demo records the order; complete payment integration by adding your gateway keys and flow on the server.</p>}
        </div>

        <div className="card h-fit p-5">
          <h2 className="font-display text-xl">Order Summary</h2>
          <div className="mt-3 max-h-56 space-y-2 overflow-auto text-sm">
            {items.map(i => <div key={i.key} className="flex justify-between"><span>{i.name} × {i.quantity}</span><span>{fmtPKR(i.price*i.quantity)}</span></div>)}
          </div>
          <div className="mt-4 space-y-2 border-t pt-3 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{fmtPKR(subtotal)}</span></div>
            <div className="flex justify-between"><span>{form.orderType === 'delivery' ? 'Delivery' : 'Pickup'}</span><span>{form.orderType === 'delivery' ? fmtPKR(delivery) : 'Free'}</span></div>
            {couponCode && <div className="flex justify-between text-green-700"><span>Coupon ({couponCode})</span><span>applied at confirm</span></div>}
            {taxLines.map((t, i) => <div key={i} className="flex justify-between text-cg-cream/80"><span>{t.name} ({t.type==='percent'?`${t.value}%`:fmtPKR(t.value)})</span><span>{fmtPKR(t.amount)}</span></div>)}
            <div className="flex justify-between text-base font-semibold"><span>Total (est.)</span><span>{fmtPKR(total)}</span></div>
          </div>
          <button disabled={submitting} className="btn-gold mt-5 w-full">{submitting ? 'Placing Order...' : 'Confirm Order'}</button>
        </div>
      </form>
    </div>
  );
}
