import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { fmtPKR } from '../api';

export default function OrderSuccess() {
  const { state } = useLocation();
  const order = state?.order;
  if (!order) return (
    <div className="container-page py-16 text-center">
      <h1 className="font-display text-3xl text-[#f2ead8]">Order Status</h1>
      <p className="mt-2 text-cg-cream/70">No recent order found in this session.</p>
      <Link to="/menu" className="btn btn-gold mt-6">Browse Menu</Link>
    </div>
  );
  return (
    <div className="container-page py-12">
      <div className="mx-auto max-w-2xl card p-8 text-center">
        <CheckCircle2 className="mx-auto text-green-600" size={48} />
        <h1 className="mt-3 font-display text-3xl">Order Confirmed</h1>
        <p className="mt-2 text-grove-900/70">Thank you, {order.customer?.name}. Your order has been received.</p>
        <div className="mt-6 rounded-2xl bg-sand/60 p-4 text-left">
          <div className="grid gap-2 text-sm sm:grid-cols-2">
            <div><span className="text-grove-900/60">Order Number</span><div className="font-semibold text-grove-900">{order.orderNumber}</div></div>
            <div><span className="text-grove-900/60">Status</span><div className="font-semibold capitalize">{order.status?.replace(/_/g,' ')}</div></div>
            <div><span className="text-grove-900/60">Type</span><div className="font-semibold capitalize">{order.orderType}</div></div>
            <div><span className="text-grove-900/60">Estimated</span><div className="font-semibold">{order.estimatedDelivery || '—'}</div></div>
            <div><span className="text-grove-900/60">Total</span><div className="font-semibold text-grove-800">{fmtPKR(order.total)}</div></div>
            <div><span className="text-grove-900/60">Payment</span><div className="font-semibold uppercase">{order.paymentMethod}</div></div>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/menu" className="btn btn-gold">Back to Menu</Link>
          <Link to="/" className="btn btn-outline">Home</Link>
        </div>
      </div>
    </div>
  );
}
