import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { api, fmtPKR } from '../api';
import { useAuth } from '../context/AuthContext';

const TABS = [
  ['overview','Overview'],['orders','Orders'],['products','Products'],['categories','Categories'],['customers','Customers'],['coupons','Offers'],['taxes','Taxes']
];
const STATUS = ['received','confirmed','preparing','ready','out_for_delivery','delivered','cancelled'];

export default function AdminDashboard() {
  const { admin, logout } = useAuth();
  const [tab, setTab] = useState('overview');
  return (
    <div className="container-page py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-[#f2ead8]">Admin Dashboard</h1>
          <p className="text-sm text-cg-cream/70">Signed in as {admin?.name} ({admin?.email})</p>
        </div>
        <button onClick={logout} className="btn-outline">Log out</button>
      </div>
      <div className="mt-6 flex gap-2 overflow-x-auto border-b border-[rgba(255,210,74,0.2)] pb-2">
        {TABS.map(([k,l]) => <button key={k} onClick={()=>setTab(k)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${tab===k?'cg-gold-gradient text-[#142722]':'bg-[#233833] text-cg-cream border border-[rgba(255,210,74,0.3)]'}`}>{l}</button>)}
      </div>
      <div className="mt-6">
        {tab==='overview' && <Overview />}
        {tab==='orders' && <Orders />}
        {tab==='products' && <Products />}
        {tab==='categories' && <Categories />}
        {tab==='customers' && <Customers />}
        {tab==='coupons' && <Coupons />}
        {tab==='taxes' && <Taxes />}
      </div>
    </div>
  );
}

function Overview() {
  const [d, setD] = useState(null);
  useEffect(() => {
    async function loadData() {
      try { setD(await api.get('/api/dashboard')); } catch (e) { toast.error(e.message); }
    }
    loadData();
  }, []);
  if (!d) return <p className="text-cg-cream/70">Loading...</p>;
  const cards = [
    ['Total Sales', fmtPKR(d.totalSales)], ['Total Orders', d.totalOrders], ['Pending', d.pendingOrders],
    ['Completed', d.completedOrders], ['Cancelled', d.cancelledOrders], ['Customers', d.totalCustomers]
  ];
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([l,v]) => <div key={l} className="card p-4"><div className="text-sm text-cg-cream/60">{l}</div><div className="mt-1 text-2xl font-semibold text-[#f2ead8]">{v}</div></div>)}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h3 className="font-display text-xl text-[#f2ead8]">Bestselling Dishes</h3>
          <ul className="mt-3 space-y-2 text-sm">{(d.topProducts||[]).map(p => <li key={p._id} className="flex justify-between"><span className="text-cg-cream">{p._id}</span><span className="text-cg-cream/60">{p.qty} sold · {fmtPKR(p.revenue)}</span></li>)}{!d.topProducts?.length && <li className="text-cg-cream/50">No sales data yet.</li>}</ul>
        </div>
        <div className="card p-5">
          <h3 className="font-display text-xl text-[#f2ead8]">Revenue (Last 7 Days)</h3>
          <div className="mt-3 space-y-2">{(d.revenueByDay||[]).map(r => (
            <div key={r._id} className="flex items-center gap-2 text-sm"><span className="w-24 text-cg-cream/60">{r._id}</span><div className="h-2 flex-1 rounded bg-[#233833]"><div className="h-2 rounded cg-gold-gradient" style={{width: `${Math.min(100, (r.total / Math.max(1,d.totalSales||1))*400)}%`}} /></div><span className="text-cg-cream">{fmtPKR(r.total)}</span></div>
          ))}{!d.revenueByDay?.length && <p className="text-sm text-cg-cream/50">No recent revenue.</p>}</div>
        </div>
      </div>
      <div className="card mt-6 p-5">
        <h3 className="font-display text-xl text-[#f2ead8]">Recent Orders</h3>
        <div className="mt-3 overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-cg-cream/60"><th className="py-2">Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead><tbody>
          {(d.recentOrders||[]).map(o => <tr key={o._id} className="border-t border-[rgba(255,210,74,0.15)]"><td className="py-2 font-medium text-cg-cream">{o.orderNumber}</td><td className="text-cg-cream/80">{o.customer?.name}</td><td className="text-cg-cream">{fmtPKR(o.total)}</td><td className="capitalize text-cg-cream/80">{o.status?.replace(/_/g,' ')}</td></tr>)}
        </tbody></table></div>
      </div>
    </div>
  );
}

function Orders() {
  const [orders, setOrders] = useState([]);
  const [sel, setSel] = useState(null);
  useEffect(() => {
    async function loadData() {
      try { setOrders(await api.get('/api/orders')); } catch (e) { toast.error(e.message); }
    }
    loadData();
  }, []);
  const loadData = async () => { try { setOrders(await api.get('/api/orders')); } catch (e) { toast.error(e.message); } };
  const setStatus = async (id, status) => { try { await api.patch(`/api/orders/${id}/status`, { status }); toast.success('Status updated'); await loadData(); if (sel?._id===id) setSel(await api.get(`/api/orders/${id}`)); } catch(e){ toast.error(e.message); } };
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr,380px]">
      <div className="card overflow-x-auto p-4">
        <table className="w-full text-sm"><thead><tr className="text-left text-cg-cream/60"><th className="py-2">Order</th><th>Customer</th><th>Total</th><th>Status</th><th></th></tr></thead><tbody>
          {orders.map(o => <tr key={o._id} className="border-t border-[rgba(255,210,74,0.15)]"><td className="py-2 font-medium text-cg-cream">{o.orderNumber}</td><td className="text-cg-cream/80">{o.customer?.name}<div className="text-xs text-cg-cream/50">{o.customer?.phone}</div></td><td className="text-cg-cream">{fmtPKR(o.total)}</td><td><select value={o.status} onChange={e=>setStatus(o._id,e.target.value)} className="rounded border border-[rgba(255,210,74,0.3)] bg-[#1E352F] px-2 py-1 text-xs capitalize text-cg-cream">{STATUS.map(s=><option key={s} value={s}>{s.replace(/_/g,' ')}</option>)}</select></td><td><button onClick={()=>setSel(o)} className="text-cg-gold underline">View</button></td></tr>)}
          {!orders.length && <tr><td colSpan={5} className="py-6 text-center text-cg-cream/50">No orders yet.</td></tr>}
        </tbody></table>
      </div>
      <div className="card p-4">
        <h3 className="font-display text-xl text-[#f2ead8]">Order Details</h3>
        {sel ? (
          <div className="mt-3 text-sm text-cg-cream">
            <div className="font-semibold">{sel.orderNumber}</div>
            <div className="mt-2 text-cg-cream/70">{sel.customer?.name} · {sel.customer?.phone}<br/>{sel.customer?.email}<br/>{sel.customer?.address} {sel.customer?.area}</div>
            <div className="mt-2 capitalize text-cg-cream/80">{sel.orderType} · {sel.paymentMethod}</div>
            <ul className="mt-3 space-y-2 border-t border-[rgba(255,210,74,0.2)] pt-2">{sel.items?.map((i,idx)=>(
              <li key={idx} className="border-b border-[rgba(255,210,74,0.08)] pb-2 last:border-0 last:pb-0">
                <div className="flex justify-between gap-3"><span>{i.name} × {i.quantity}</span><span className="shrink-0">{fmtPKR(i.price*i.quantity)}</span></div>
                {i.portion && <div className="text-xs text-cg-cream/55">Portion: {i.portion}</div>}
                {i.customizations?.length > 0 && <div className="text-xs text-cg-cream/55">Customizations: {i.customizations.join(', ')}</div>}
                {i.instructions && <div className="mt-1 rounded bg-[rgba(255,210,74,0.08)] px-2 py-1 text-xs text-[#FFD24A]"><span className="font-semibold">Special instructions:</span> {i.instructions}</div>}
              </li>
            ))}</ul>
            {sel.customer?.instructions && <div className="mt-3 rounded bg-[rgba(255,210,74,0.08)] px-2 py-2 text-xs text-cg-cream/80"><span className="font-semibold text-[#FFD24A]">Order instructions:</span> {sel.customer.instructions}</div>}
            {Number(sel.taxAmount) > 0 && <div className="mt-2 flex justify-between text-sm text-cg-cream/80"><span>Tax</span><span>{fmtPKR(sel.taxAmount)}</span></div>}
            {sel.taxes?.length > 0 && <div className="mt-1 space-y-0.5 text-xs text-cg-cream/55">{sel.taxes.map((t, i) => <div key={i} className="flex justify-between"><span>{t.name} ({t.type==='percent'?`${t.value}%`:`PKR ${t.value}`})</span><span>{fmtPKR(t.amount)}</span></div>)}</div>}
            <div className="mt-2 flex justify-between font-semibold"><span>Total</span><span className="text-cg-gold">{fmtPKR(sel.total)}</span></div>
          </div>
        ) : <p className="mt-3 text-cg-cream/50">Select an order to view details.</p>}
      </div>
    </div>
  );
}

function Products() {
  const [items, setItems] = useState([]);
  const [cats, setCats] = useState([]);
  const empty = { name:'', description:'', price:'', image:'', category:'', popular:false, newArrival:false, available:true };
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  useEffect(() => {
    async function loadData() {
      try {
        const [p,c] = await Promise.all([api.get('/api/products?available=all'), api.get('/api/categories?all=true')]);
        setItems(p); setCats(c);
        if (c[0]) setForm(f=>({ ...f, category: f.category || c[0]._id }));
      } catch (e) { toast.error(e.message); }
    }
    loadData();
  }, []);
  const loadData = async () => {
    try {
      const [p,c] = await Promise.all([api.get('/api/products?available=all'), api.get('/api/categories?all=true')]);
      setItems(p); setCats(c);
    } catch (e) { toast.error(e.message); }
  };
  const save = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, price: Number(form.price) };
      if (editing) await api.put(`/api/products/${editing}`, payload); else await api.post('/api/products', payload);
      toast.success(editing ? 'Product updated' : 'Product added'); setForm({...empty, category: cats[0]?._id||''}); setEditing(null); await loadData();
    } catch (e) { toast.error(e.message); }
  };
  const edit = (p) => { setEditing(p._id); setForm({ name:p.name, description:p.description||'', price:p.price, image:p.image||'', category:p.category?._id||p.category, popular:!!p.popular, newArrival:!!p.newArrival, available:p.available!==false }); window.scrollTo({top:0,behavior:'smooth'}); };
  const del = async (id) => { if (!confirm('Delete this product?')) return; await api.del(`/api/products/${id}`); toast.success('Deleted'); await loadData(); };
  const onFile = (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader();
    r.onload = async () => { try { const res = await api.post('/api/upload', { image: r.result }); setForm(v=>({...v, image: res.url})); toast.success('Image ready'); } catch(err){ toast.error(err.message); } };
    r.readAsDataURL(f);
  };
  return (
    <div>
      <form onSubmit={save} className="card mb-6 grid gap-3 p-5 md:grid-cols-2 text-cg-cream">
        <h3 className="font-display text-xl text-[#f2ead8] md:col-span-2">{editing?'Edit Product':'Add New Product'}</h3>
        <div><label className="label">Name</label><input className="input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required /></div>
        <div><label className="label">Price (PKR)</label><input type="number" className="input" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} required /></div>
        <div className="md:col-span-2"><label className="label">Description</label><textarea className="input" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} /></div>
        <div><label className="label">Category</label><select className="input" value={form.category} onChange={e=>setForm({...form,category:e.target.value})} required>{cats.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}</select></div>
        <div><label className="label">Image URL (or upload)</label><input className="input" value={form.image} onChange={e=>setForm({...form,image:e.target.value})} placeholder="https://..." /><input type="file" accept="image/*" onChange={onFile} className="mt-1 text-xs text-cg-cream/70" /></div>
        <div className="flex flex-wrap items-center gap-4 text-sm md:col-span-2">
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.popular} onChange={e=>setForm({...form,popular:e.target.checked})}/> Popular</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.newArrival} onChange={e=>setForm({...form,newArrival:e.target.checked})}/> New Arrival</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.available} onChange={e=>setForm({...form,available:e.target.checked})}/> Available</label>
        </div>
        <div className="flex gap-2 md:col-span-2"><button className="btn-gold">{editing?'Update':'Add Product'}</button>{editing && <button type="button" onClick={()=>{setEditing(null);setForm({...empty,category:cats[0]?._id||''});}} className="btn-outline">Cancel</button>}</div>
      </form>
      <div className="card overflow-x-auto p-4">
        <table className="w-full text-sm"><thead><tr className="text-left text-cg-cream/60"><th className="py-2">Name</th><th>Category</th><th>Price</th><th>Flags</th><th></th></tr></thead><tbody>
          {items.map(p => <tr key={p._id} className="border-t border-[rgba(255,210,74,0.15)]"><td className="py-2 text-cg-cream">{p.name}</td><td className="text-cg-cream/80">{p.category?.name}</td><td className="text-cg-cream">{fmtPKR(p.price)}</td><td className="text-cg-cream/70">{[p.popular&&'Popular',p.newArrival&&'New',!p.available&&'Off'].filter(Boolean).join(', ')||'—'}</td><td className="space-x-2 whitespace-nowrap"><button onClick={()=>edit(p)} className="text-cg-gold underline">Edit</button><button onClick={()=>del(p._id)} className="text-red-400 underline">Delete</button></td></tr>)}
        </tbody></table>
      </div>
    </div>
  );
}

function Categories() {
  const [cats, setCats] = useState([]);
  const [form, setForm] = useState({ name:'', slug:'', order:0, active:true, image:'' });
  const [editing, setEditing] = useState(null);
  useEffect(() => {
    async function loadData() {
      try { setCats(await api.get('/api/categories?all=true')); } catch (e) { toast.error(e.message); }
    }
    loadData();
  }, []);
  const loadData = async () => { try { setCats(await api.get('/api/categories?all=true')); } catch (e) { toast.error(e.message); } };
  const slugify = (s) => s.toLowerCase().trim().replace(/&/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');
  const save = async (e) => { e.preventDefault(); try { const payload = {...form, slug: form.slug||slugify(form.name), order:Number(form.order)||0}; if(editing) await api.put(`/api/categories/${editing}`, payload); else await api.post('/api/categories', payload); toast.success('Saved'); setForm({ name:'', slug:'', order:0, active:true, image:''}); setEditing(null); await loadData(); } catch(e){ toast.error(e.message); } };
  const edit = (c) => { setEditing(c._id); setForm({ name:c.name, slug:c.slug, order:c.order||0, active:c.active!==false, image:c.image||'' }); };
  const del = async (id) => { if(!confirm('Delete category?')) return; try{ await api.del(`/api/categories/${id}`); toast.success('Deleted'); await loadData(); }catch(e){ toast.error(e.message);} };
  return (
    <div>
      <form onSubmit={save} className="card mb-6 grid gap-3 p-5 md:grid-cols-2 text-cg-cream">
        <h3 className="font-display text-xl text-[#f2ead8] md:col-span-2">{editing?'Edit':'Add'} Category</h3>
        <div><label className="label">Name</label><input className="input" value={form.name} onChange={e=>setForm({...form,name:e.target.value, slug: form.slug||slugify(e.target.value)})} required /></div>
        <div><label className="label">Slug</label><input className="input" value={form.slug} onChange={e=>setForm({...form,slug:e.target.value})} required /></div>
        <div><label className="label">Display Order</label><input type="number" className="input" value={form.order} onChange={e=>setForm({...form,order:e.target.value})} /></div>
        <div><label className="label">Image URL</label><input className="input" value={form.image} onChange={e=>setForm({...form,image:e.target.value})} /></div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.active} onChange={e=>setForm({...form,active:e.target.checked})}/> Active</label>
        <div className="flex gap-2 md:col-span-2"><button className="btn-gold">Save</button>{editing && <button type="button" className="btn-outline" onClick={()=>{setEditing(null);setForm({ name:'', slug:'', order:0, active:true, image:''});}}>Cancel</button>}</div>
      </form>
      <div className="card overflow-x-auto p-4"><table className="w-full text-sm"><thead><tr className="text-left text-cg-cream/60"><th className="py-2">Order</th><th>Name</th><th>Slug</th><th>Active</th><th></th></tr></thead><tbody>
        {cats.map(c => <tr key={c._id} className="border-t border-[rgba(255,210,74,0.15)]"><td className="py-2 text-cg-cream">{c.order}</td><td className="text-cg-cream">{c.name}</td><td className="text-cg-cream/80">{c.slug}</td><td className="text-cg-cream/80">{c.active?'Yes':'No'}</td><td className="space-x-2"><button onClick={()=>edit(c)} className="text-cg-gold underline">Edit</button><button onClick={()=>del(c._id)} className="text-red-400 underline">Delete</button></td></tr>)}
      </tbody></table></div>
    </div>
  );
}

function Customers() {
  const [rows, setRows] = useState([]);
  useEffect(() => {
    async function loadData() {
      try { setRows(await api.get('/api/customers')); } catch (e) { toast.error(e.message); }
    }
    loadData();
  }, []);
  return (
    <div className="card overflow-x-auto p-4">
      <table className="w-full text-sm"><thead><tr className="text-left text-cg-cream/60"><th className="py-2">Name</th><th>Phone</th><th>Email</th><th>Orders</th><th>Total Spent</th></tr></thead><tbody>
        {rows.map(r => <tr key={r._id} className="border-t border-[rgba(255,210,74,0.15)]"><td className="py-2 text-cg-cream">{r.name}</td><td className="text-cg-cream/80">{r.phone}</td><td className="text-cg-cream/80">{r.email||'—'}</td><td className="text-cg-cream">{r.orders}</td><td className="text-cg-cream">{fmtPKR(r.totalSpent)}</td></tr>)}
        {!rows.length && <tr><td colSpan={5} className="py-6 text-center text-cg-cream/50">No customers yet.</td></tr>}
      </tbody></table>
    </div>
  );
}

function Coupons() {
  const [rows, setRows] = useState([]);
  const empty = { code:'', type:'percent', value:10, minOrder:0, active:true, expiresAt:'' };
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  useEffect(() => {
    async function loadData() {
      try { setRows(await api.get('/api/coupons')); } catch (e) { toast.error(e.message); }
    }
    loadData();
  }, []);
  const loadData = async () => { try { setRows(await api.get('/api/coupons')); } catch (e) { toast.error(e.message); } };
  const save = async (e) => { e.preventDefault(); try { const payload = { ...form, value:Number(form.value), minOrder:Number(form.minOrder||0), expiresAt: form.expiresAt||null }; if(editing) await api.put(`/api/coupons/${editing}`, payload); else await api.post('/api/coupons', payload); toast.success('Saved'); setForm(empty); setEditing(null); await loadData(); } catch(e){ toast.error(e.message);} };
  const edit = (c) => { setEditing(c._id); setForm({ code:c.code, type:c.type, value:c.value, minOrder:c.minOrder||0, active:c.active!==false, expiresAt: c.expiresAt ? c.expiresAt.slice(0,10) : '' }); };
  const del = async (id) => { if(!confirm('Delete coupon?')) return; await api.del(`/api/coupons/${id}`); toast.success('Deleted'); await loadData(); };
  return (
    <div>
      <form onSubmit={save} className="card mb-6 grid gap-3 p-5 md:grid-cols-3 text-cg-cream">
        <h3 className="font-display text-xl text-[#f2ead8] md:col-span-3">{editing?'Edit':'Create'} Coupon</h3>
        <div><label className="label">Code</label><input className="input" value={form.code} onChange={e=>setForm({...form,code:e.target.value.toUpperCase()})} required /></div>
        <div><label className="label">Type</label><select className="input" value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option value="percent">Percent</option><option value="fixed">Fixed (PKR)</option></select></div>
        <div><label className="label">Value</label><input type="number" className="input" value={form.value} onChange={e=>setForm({...form,value:e.target.value})} required /></div>
        <div><label className="label">Min Order (PKR)</label><input type="number" className="input" value={form.minOrder} onChange={e=>setForm({...form,minOrder:e.target.value})} /></div>
        <div><label className="label">Expires</label><input type="date" className="input" value={form.expiresAt} onChange={e=>setForm({...form,expiresAt:e.target.value})} /></div>
        <label className="flex items-end gap-2 pb-2 text-sm"><input type="checkbox" checked={form.active} onChange={e=>setForm({...form,active:e.target.checked})}/> Active</label>
        <div className="flex gap-2 md:col-span-3"><button className="btn-gold">Save</button>{editing && <button type="button" className="btn-outline" onClick={()=>{setEditing(null);setForm(empty);}}>Cancel</button>}</div>
      </form>
      <div className="card overflow-x-auto p-4"><table className="w-full text-sm"><thead><tr className="text-left text-cg-cream/60"><th className="py-2">Code</th><th>Discount</th><th>Min</th><th>Active</th><th></th></tr></thead><tbody>
        {rows.map(c => <tr key={c._id} className="border-t border-[rgba(255,210,74,0.15)]"><td className="py-2 font-medium text-cg-cream">{c.code}</td><td className="text-cg-cream/80">{c.type==='percent'?`${c.value}%`:fmtPKR(c.value)}</td><td className="text-cg-cream/80">{fmtPKR(c.minOrder||0)}</td><td className="text-cg-cream/80">{c.active?'Yes':'No'}</td><td className="space-x-2"><button onClick={()=>edit(c)} className="text-cg-gold underline">Edit</button><button onClick={()=>del(c._id)} className="text-red-400 underline">Delete</button></td></tr>)}
      </tbody></table></div>
    </div>
  );
}

function Taxes() {
  const [rows, setRows] = useState([]);
  const empty = { name:'', type:'percent', value:0, active:true, appliesTo:'all' };
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  useEffect(() => {
    async function loadData() {
      try { setRows(await api.get('/api/taxes')); } catch (e) { toast.error(e.message); }
    }
    loadData();
  }, []);
  const loadData = async () => { try { setRows(await api.get('/api/taxes')); } catch (e) { toast.error(e.message); } };
  const save = async (e) => { e.preventDefault(); try { const payload = { ...form, value: Number(form.value) }; if(editing) await api.put(`/api/taxes/${editing}`, payload); else await api.post('/api/taxes', payload); toast.success('Saved'); setForm(empty); setEditing(null); await loadData(); } catch(e){ toast.error(e.message);} };
  const edit = (t) => { setEditing(t._id); setForm({ name:t.name, type:t.type, value:t.value, active:t.active!==false, appliesTo:t.appliesTo||'all' }); };
  const del = async (id) => { if(!confirm('Delete tax?')) return; await api.del(`/api/taxes/${id}`); toast.success('Deleted'); await loadData(); };
  return (
    <div>
      <form onSubmit={save} className="card mb-6 grid gap-3 p-5 md:grid-cols-3 text-cg-cream">
        <h3 className="font-display text-xl text-[#f2ead8] md:col-span-3">{editing?'Edit':'Add'} Tax</h3>
        <div><label className="label">Name</label><input className="input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. GST" required /></div>
        <div><label className="label">Type</label><select className="input" value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option value="percent">Percent</option><option value="fixed">Fixed (PKR)</option></select></div>
        <div><label className="label">Value</label><input type="number" step="0.01" className="input" value={form.value} onChange={e=>setForm({...form,value:e.target.value})} required /></div>
        <div><label className="label">Applies To</label><select className="input" value={form.appliesTo} onChange={e=>setForm({...form,appliesTo:e.target.value})}><option value="all">All Orders</option><option value="delivery">Delivery</option><option value="pickup">Pickup</option></select></div>
        <label className="flex items-end gap-2 pb-2 text-sm"><input type="checkbox" checked={form.active} onChange={e=>setForm({...form,active:e.target.checked})}/> Active</label>
        <div className="flex gap-2 md:col-span-3"><button className="btn-gold">Save</button>{editing && <button type="button" className="btn-outline" onClick={()=>{setEditing(null);setForm(empty);}}>Cancel</button>}</div>
      </form>
      <div className="card overflow-x-auto p-4"><table className="w-full text-sm"><thead><tr className="text-left text-cg-cream/60"><th className="py-2">Name</th><th>Type</th><th>Value</th><th>Applies To</th><th>Active</th><th></th></tr></thead><tbody>
        {rows.map(t => <tr key={t._id} className="border-t border-[rgba(255,210,74,0.15)]"><td className="py-2 font-medium text-cg-cream">{t.name}</td><td className="text-cg-cream/80">{t.type}</td><td className="text-cg-cream/80">{t.type==='percent'?`${t.value}%`:fmtPKR(t.value)}</td><td className="capitalize text-cg-cream/80">{t.appliesTo}</td><td className="text-cg-cream/80">{t.active?'Yes':'No'}</td><td className="space-x-2"><button onClick={()=>edit(t)} className="text-cg-gold underline">Edit</button><button onClick={()=>del(t._id)} className="text-red-400 underline">Delete</button></td></tr>)}
        {!rows.length && <tr><td colSpan={6} className="py-6 text-center text-cg-cream/50">No taxes configured.</td></tr>}
      </tbody></table></div>
    </div>
  );
}