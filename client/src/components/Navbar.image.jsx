import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ShoppingBag, Truck, Menu, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import logo from '../assets/logo.png';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/menu', label: 'Menu' },
  { to: '/about', label: 'About' },
];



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
  const { orderType, setOrderType } = useCart();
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
            <img src={logo} alt="Coconut Grove logo" style={{ width: 56, height: 76, objectFit: "contain" }} />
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

          <div className="hidden min-[900px]:block"><Pills orderType={orderType} setOrderType={setOrderType} /></div>
          <button type="button" className="min-[900px]:hidden text-cg-gold p-2" onClick={() => setOpen(v=>!v)} aria-label="Menu">{open ? <X size={28}/> : <Menu size={28}/>}</button>
        </div>

        {open && (
          <div className="min-[900px]:hidden border-t border-[rgba(255,210,74,.2)] pb-4 pt-3">
            <nav className="flex flex-col gap-1">
              {navLinks.map((n) => <NavLink key={n.to} to={n.to} onClick={() => setOpen(false)} className={({ isActive }) => `py-2 text-[17px] ${isActive ? 'text-cg-gold' : 'text-[#f2ead8]'}`}>{n.label}</NavLink>)}
            </nav>
            <div className="mt-3"><Pills orderType={orderType} setOrderType={setOrderType} compact /></div>
          </div>
        )}
      </div>
    </header>
  );
}
