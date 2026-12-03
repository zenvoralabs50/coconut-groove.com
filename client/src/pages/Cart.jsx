import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Minus, Plus, Bike, Store } from 'lucide-react';
import toast from 'react-hot-toast';
import { fmtPKR, api } from '../api';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { items, updateQty, remove, subtotal, orderType, setOrderType, deliveryCharge } = useCart();
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [applied, setApplied] = useState('');
  const nav = useNavigate();
  const total = Math.max(0, subtotal + deliveryCharge - discount);

  const applyCoupon = async () => {
    if (!coupon.trim()) return;
    try {
      const r = await api.post('/api/coupons/validate', { code: coupon, subtotal });
      setDiscount(Math.min(r.discount, subtotal));
      setApplied(r.code);
      toast.success(`Coupon ${r.code} applied`);
    } catch (e) { setDiscount(0); setApplied(''); toast.error(e.message); }
  };

  if (!items.length) return (
    <div className="cg-container py-20 text-center">
      <h1 className="font-display text-4xl text-[#f2ead8]">Your Cart</h1>
      <p className="mt-4 text-lg text-cg-cream/70">Your cart is empty.</p>
      <Link to="/menu" className="btn btn-gold mt-8">Browse Menu</Link>
    </div>
  );

  return (
    <div className="cg-container py-12">
      <h1 className="font-display text-4xl text-[#f2ead8]">Your Cart</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr,380px]">
        <div className="space-y-4">
          {items.map((i) => (
            <div key={i.key} className="card flex gap-4 p-4">
              <img src={i.image || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=300&q=80'} alt={i.name} className="h-28 w-28 rounded-[10px] object-cover" />
              <div className="flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-lg font-semibold text-[#f2ead8]">{i.name}</div>
                    {i.portion && <div className="text-sm text-cg-cream/60">{i.portion}</div>}
                    <div className="mt-1 text-cg-gold">{fmtPKR(i.price)}</div>
                  </div>
                  <button onClick={()=>remove(i.key)} className="text-red-400 hover:text-red-300" aria-label="Remove"><Trash2 size={18}/></button>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <button onClick={()=>updateQty(i.key, i.quantity-1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(255,210,74,.35)] bg-[#233833] text-cg-cream hover:border-cg-gold"><Minus size={14}/></button>
                  <span className="w-6 text-center font-semibold">{i.quantity}</span>
                  <button onClick={()=>updateQty(i.key, i.quantity+1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(255,210,74,.35)] bg-[#233833] text-cg-cream hover:border-cg-gold"><Plus size={14}/></button>
                  <span className="ml-auto text-lg font-semibold text-[#f2ead8]">{fmtPKR(i.price * i.quantity)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="card h-fit p-6">
          <h2 className="font-display text-2xl text-[#f2ead8]">Order Summary</h2>
          <div className="mt-5">
            <div className="mb-3 text-sm font-medium uppercase tracking-[0.2em] text-cg-cream/50">Order Type</div>
            <div className="flex rounded-full border border-[rgba(255,210,74,.25)] bg-[#233833]/50 p-1">
              <button type="button" onClick={() => setOrderType('pickup')} className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-2.5 text-sm transition ${orderType==='pickup' ? 'cg-gold-gradient text-[#142722]' : 'text-cg-cream/70 hover:text-cg-cream'}`}><Store size={15}/> Pickup</button>
              <button type="button" onClick={() => setOrderType('delivery')} className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-2.5 text-sm transition ${orderType==='delivery' ? 'cg-gold-gradient text-[#142722]' : 'text-cg-cream/70 hover:text-cg-cream'}`}><Bike size={15}/> Delivery</button>
            </div>
          </div>
          <div className="mt-5 space-y-3 text-base">
            <div className="flex justify-between"><span className="text-cg-cream/70">Subtotal</span><span>{fmtPKR(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-cg-cream/70">{orderType === 'delivery' ? 'Delivery' : 'Pickup'}</span><span>{orderType === 'delivery' ? fmtPKR(deliveryCharge) : 'Free'}</span></div>
            {discount > 0 && <div className="flex justify-between text-green-400"><span>Discount ({applied})</span><span>-{fmtPKR(discount)}</span></div>}
            <div className="flex justify-between border-t border-[rgba(255,210,74,.2)] pt-3 text-lg font-semibold"><span>Total</span><span className="text-cg-gold">{fmtPKR(total)}</span></div>
          </div>
          <div className="mt-5 flex gap-2">
            <input value={coupon} onChange={(e)=>setCoupon(e.target.value.toUpperCase())} className="input" placeholder="Coupon code" />
            <button onClick={applyCoupon} className="btn-outline !px-4 !py-2">Apply</button>
          </div>
          <button onClick={()=>nav('/checkout', { state: { coupon: applied, discount, orderType } })} className="btn btn-gold mt-5 w-full">Proceed to Checkout</button>
          <p className="mt-3 text-center text-sm text-cg-cream/50">{orderType === 'delivery' ? 'Delivery charge (PKR 200) applied.' : 'Pickup selected — no delivery charge.'}</p>
        </div>
      </div>
    </div>
  );
}
