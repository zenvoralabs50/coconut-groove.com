import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext();
const KEY = 'cg_cart_v1';
const TYPE_KEY = 'cg_order_type';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
  });
  const [orderType, setOrderType] = useState(() => localStorage.getItem(TYPE_KEY) || 'delivery');

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(items)); }, [items]);
  useEffect(() => { localStorage.setItem(TYPE_KEY, orderType); }, [orderType]);

  const add = (product, qty = 1, opts = {}) => {
    setItems((prev) => {
      const key = `${product._id}|${opts.portion || ''}|${(opts.customizations||[]).join(',')}`;
      const idx = prev.findIndex((i) => i.key === key);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + qty, instructions: opts.instructions || next[idx].instructions };
        return next;
      }
      return [...prev, {
        key,
        product: product._id,
        name: product.name,
        price: opts.priceOverride ?? product.price,
        image: product.image,
        quantity: qty,
        portion: opts.portion || '',
        customizations: opts.customizations || [],
        instructions: opts.instructions || ''
      }];
    });
  };

  const updateQty = (key, qty) => setItems((prev) => prev.map((i) => i.key === key ? { ...i, quantity: Math.max(1, qty) } : i));
  const remove = (key) => setItems((prev) => prev.filter((i) => i.key !== key));
  const clear = () => setItems([]);

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const count = items.reduce((s, i) => s + i.quantity, 0);
  const deliveryCharge = orderType === 'delivery' ? 200 : 0;

  const value = useMemo(() => ({ items, add, updateQty, remove, clear, subtotal, count, orderType, setOrderType, deliveryCharge }), [items, subtotal, count, orderType, deliveryCharge]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
