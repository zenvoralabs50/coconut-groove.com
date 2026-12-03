import React from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { fmtPKR } from '../api';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { add } = useCart();

  const quickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    add(product, 1);
    toast.success(`${product.name} added to cart`);
  };

  return (
    <Link
      to={`/menu/${product._id}`}
      className="group flex flex-col overflow-hidden rounded-[16px] border border-[rgba(255,210,74,0.28)] bg-[linear-gradient(160deg,#0B211A_0%,#071C16_100%)] shadow-[0_8px_24px_rgba(0,0,0,0.22)] transition-all duration-[350ms] ease-out hover:-translate-y-[3px] hover:border-[#FFD24A] hover:shadow-[0_12px_30px_rgba(255,210,74,0.14)]"
    >
      <div className="relative h-[220px] w-full shrink-0 overflow-hidden sm:h-[240px]">
        <img
          src={product.image || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80'}
          alt={product.name}
          className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-[350ms] ease-out group-hover:scale-[1.06]"
          loading="lazy"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col px-[18px] py-[18px]">
        <h3 className="line-clamp-2 font-playfair text-[20px] font-semibold leading-[1.35] text-[#F2EBDD] transition-colors duration-300 group-hover:text-[#fff8eb]">
          {product.name}
        </h3>
        <div className="mt-[14px]">
          <span className="inline-flex items-center rounded-[30px] border border-[rgba(255,210,74,0.55)] px-[13px] py-[7px] text-[15px] font-medium leading-none text-[#FFD24A] shadow-[0_0_12px_rgba(255,210,74,0.25)]">
            {fmtPKR(product.price)}
          </span>
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 pt-[14px]">
          <div className="text-[11px] uppercase tracking-[3px] text-[#A99F89] transition-colors duration-300 group-hover:text-[#FFD24A]">
            VIEW ↗
          </div>
          <button
            type="button"
            onClick={quickAdd}
            aria-label={`Add ${product.name} to cart`}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[rgba(255,210,74,0.55)] bg-[rgba(255,210,74,0.08)] text-[#FFD24A] transition hover:bg-[#FFD24A] hover:text-[#071C16] hover:shadow-[0_0_14px_rgba(255,210,74,0.35)]"
          >
            <Plus size={18} strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </Link>
  );
}

