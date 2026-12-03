import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ShoppingBag, Truck, Menu, X, ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/menu', label: 'Menu' },
  { to: '/about', label: 'About' }
];

function LogoMark() {
  return (
    <svg width="56" height="76" viewBox="0 0 56 76" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M28 4 C14 4 6 16 6 30 L6 58 C6 66 14 72 28 72 C42 72 50 66 50 58 L50 30 C50 16 42 4 28 4 Z" stroke="#FFD24A" strokeWidth="1.5" fill="none"/>
      <circle cx="28" cy="26" r="4" stroke="#FFD24A" strokeWidth="1.5" fill="none"/>
      <path d="M28 30 L28 54 M28 36 C22 34 18 30 16 26 M28 38 C34 36 38 32 40 28 M28 42 C23 41 19 38 18 34 M28 44 C33 43 37 40 38 36" stroke="#FFD24A" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
      <path d="M16 60 C20 56 24 58 28 60 C32 58 36 56 40 60" stroke="#FFD24A" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
      <path d="M18 64 C22 61 25 62 28 64 C31 62 34 61 38 64" stroke="#FFD24A" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
    </svg>
  );
}

function Pills({ orderType, setOrderType, compact = false }) {
  const cls = (active) => `inline-flex items-center justify-center gap-2 rounded-full transition duration-200 ${compact ? 'px-4 h-10 text-[15px]' : 'px-5 h-11 text-[16px]'} font-medium ${active ? 'cg-gold-gradient text-[#142722] shadow-[0_0_14px_rgba(255,210,74,0.22)]' : 'bg-[rgba(22,52,45,0.55)] text-[#f2ead8] border border-[rgba(255,210,74,0.45)]'}`;
  return (
    <div className="flex items-center gap-2">
      <button type="button" onClick={() => setOrderType('pickup')} className={cls(orderType === 'pickup')} aria-pressed={orderType === 'pickup'}><ShoppingBag size={20} /> Pickup</button>
      <button type="button" onClick={() => setOrderType('delivery')} className={cls(orderType === 'delivery')} aria-pressed={orderType === 'delivery'}><Truck size={20} /> Delivery</button>
    </div>
  );
}

export default function Navbar() {
  const { orderType, setOrderType, count } = useCart();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const setH = () => { if (ref.current) document.documentElement.style.setProperty('--header-height', ref.current.offsetHeight + 'px'); };
    setH(); window.addEventListener('resize', setH); return () => window.removeEventListener('resize', setH);
  }, [open]);

  return (
    <header ref={ref} className="sticky top-0 z-50" style={{ background: 'linear-gradient(180deg, rgba(29,50,45,0.92) 0%, rgba(11,33,25,0.92) 100%)', borderBottom: '1px solid rgba(255,210,74,.25)', boxShadow: '0 8px 24px rgba(0,0,0,.45)', backdropFilter: 'blur(10px)' }}>
      <div className="cg-container">
        <div className="flex items-center justify-between py-3">
          <Link to="/" className="flex items-center gap-3">
            <LogoMark />
            <div>
              <div className="font-display text-cg-gold" style={{ fontSize: 'clamp(34px,3vw,44px)', letterSpacing: '.06em', lineHeight: 1 }}>Coconut Grove</div>
              <div className="mt-1 uppercase text-cg-gold/90" style={{ fontSize: 12, letterSpacing: '.35em' }}>Fine Dining &amp; Grill</div>
            </div>
          </Link>

          <nav className="hidden items-center min-[900px]:flex" style={{ gap: 40 }}>
            {navLinks.map((n) => (
              <NavLink key={n.to} to={n.to} className={({ isActive }) => `py-2 px-1 text-[17px] font-medium transition hover:text-cg-gold ${isActive ? 'text-cg-gold' : 'text-[#f2ead8]'}`}>{n.label}</NavLink>
            ))}
          </nav>

          <div className="hidden min-[900px]:flex items-center gap-3">
            <Pills orderType={orderType} setOrderType={setOrderType} />
            <Link to="/cart" className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(255,210,74,0.45)] bg-[rgba(22,52,45,0.55)] text-cg-gold transition hover:border-cg-gold hover:bg-[rgba(22,52,45,0.8)]" aria-label="Cart">
              <ShoppingCart size={20} />
              {count > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[linear-gradient(to_bottom,#FFE58A,#D4A017)] px-1 text-[11px] font-bold text-[#142722]">{count}</span>}
            </Link>
          </div>
          <div className="flex items-center gap-2 min-[900px]:hidden">
            <Link to="/cart" className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-[rgba(255,210,74,0.45)] bg-[rgba(22,52,45,0.55)] text-cg-gold" aria-label="Cart">
              <ShoppingCart size={18} />
              {count > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[linear-gradient(to_bottom,#FFE58A,#D4A017)] px-1 text-[11px] font-bold text-[#142722]">{count}</span>}
            </Link>
            <button type="button" className="text-cg-gold p-2" onClick={() => setOpen(v=>!v)} aria-label="Menu">{open ? <X size={28}/> : <Menu size={28}/>}</button>
          </div>
        </div>

        {open && (
          <div className="min-[900px]:hidden border-t border-[rgba(255,210,74,.2)] pb-4 pt-3">
            <nav className="flex flex-col gap-1">
              {navLinks.map((n) => <NavLink key={n.to} to={n.to} onClick={() => setOpen(false)} className={({ isActive }) => `py-2 text-[17px] ${isActive ? 'text-cg-gold' : 'text-[#f2ead8]'}`}>{n.label}</NavLink>)}
              <NavLink to="/cart" onClick={() => setOpen(false)} className={({ isActive }) => `py-2 text-[17px] ${isActive ? 'text-cg-gold' : 'text-[#f2ead8]'}`}>Cart {count > 0 ? `(${count})` : ''}</NavLink>
            </nav>
            <div className="mt-3"><Pills orderType={orderType} setOrderType={setOrderType} compact /></div>
          </div>
        )}
      </div>
    </header>
  );
}
