import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { api } from '../api';
import ProductCard from '../components/ProductCard';

export default function Menu() {
  const [categories, setCategories] = useState([]);
  const [popular, setPopular] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState('popular');
  const sectionRefs = useRef({});
  const chipRefs = useRef({});
  const barRef = useRef(null);
  const lockRef = useRef(false);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [cats, pop, products] = await Promise.all([
          api.get('/api/categories'),
          api.get('/api/products?sort=most_ordered&limit=6'),
          api.get('/api/products')
        ]);
        setCategories(Array.isArray(cats) ? cats : []);
        setPopular(Array.isArray(pop) ? pop : []);
        setAllProducts(Array.isArray(products) ? products : []);
      } catch {
        setCategories([]); setPopular([]); setAllProducts([]);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const grouped = useMemo(() => {
    const map = new Map();
    for (const c of categories) map.set(c.slug, []);
    for (const p of allProducts) {
      const slug = p.category?.slug;
      if (slug && map.has(slug)) map.get(slug).push(p);
    }
    const tail = new Set(['beverages', 'mocktails', 'naan']);
    return categories
      .map((c) => ({ ...c, products: map.get(c.slug) || [] }))
      .filter((c) => c.products.length > 0)
      .sort((a, b) => {
        const aTail = tail.has((a.slug || '').toLowerCase()) || tail.has((a.name || '').toLowerCase());
        const bTail = tail.has((b.slug || '').toLowerCase()) || tail.has((b.name || '').toLowerCase());
        if (aTail === bTail) return 0;
        return aTail ? 1 : -1;
      });
  }, [categories, allProducts]);

  const sections = useMemo(() => {
    const s = [];
    if (popular.length) s.push({ id: 'popular', label: 'Most Popular', products: popular, image: popular[0]?.image });
    for (const c of grouped) s.push({ id: c.slug, label: c.name, products: c.products, image: c.image || c.products[0]?.image, tagline: c.tagline || `Explore our ${c.name.toLowerCase()} selection` });
    return s;
  }, [popular, grouped]);

  useEffect(() => {
    if (loading || !sections.length) return;
    const obs = new IntersectionObserver((entries) => {
      if (lockRef.current) return;
      const visible = entries.filter((e) => e.isIntersecting).sort((a,b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible?.target?.dataset?.section) setActive(visible.target.dataset.section);
    }, { rootMargin: '-140px 0px -60% 0px', threshold: [0.1, 0.25, 0.5] });
    sections.forEach((s) => { const el = sectionRefs.current[s.id]; if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, [loading, sections]);

  useEffect(() => {
    const el = chipRefs.current[active];
    if (el && barRef.current) {
      const bar = barRef.current;
      const left = el.offsetLeft - bar.clientWidth / 2 + el.clientWidth / 2;
      bar.scrollTo({ left, behavior: 'smooth' });
    }
  }, [active]);

  const scrollTo = (id) => {
    const el = sectionRefs.current[id];
    if (!el) return;
    lockRef.current = true;
    setActive(id);
    const headerH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 140;
    const top = el.getBoundingClientRect().top + window.scrollY - headerH - 90;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    window.setTimeout(() => { lockRef.current = false; }, 700);
  };

  const chip = (isActive) =>
    `h-10 shrink-0 rounded-full px-6 text-[14px] font-medium tracking-wide transition duration-200 whitespace-nowrap ${
      isActive
        ? 'bg-[linear-gradient(180deg,#FFE58A_0%,#FFD24A_45%,#F5B800_100%)] text-[#071C16] border border-[#FFE58A] shadow-[0_0_22px_rgba(255,210,74,0.4)]'
        : 'bg-[#0B211A] text-[#F2EBDD] border border-[rgba(255,210,74,0.35)] hover:border-[#FFD24A]/80'
    }`;

  return (
    <div className="menu-luxe-bg pb-20">
      <div className="relative h-[240px] w-full overflow-hidden sm:h-[320px] lg:h-[380px]">
        <img
          src="/menu-banner.png"
          alt="Coconut Grove menu"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[rgba(7,28,22,0.25)] via-[rgba(7,28,22,0.15)] to-[rgba(7,28,22,0.55)]" />
      </div>

      <div className="cg-container">
        <div className="pt-10 text-center sm:pt-12">
          <h1 className="font-playfair font-medium tracking-wide text-[#F2EBDD]" style={{ fontSize: 'clamp(52px, 8vw, 96px)', lineHeight: 0.98 }}>Our Menu</h1>
          <p className="mx-auto mt-5 max-w-3xl text-[17px] leading-relaxed text-[#A99F89] sm:text-[18px]">A curated selection of signature flavors, crafted with elegance and served with distinction.</p>
        </div>

        <div className="sticky z-30 mt-8 -mx-4 px-4 py-3 sm:mx-0 sm:px-0" style={{ top: 'var(--header-height)', background: 'linear-gradient(180deg, rgba(7,28,22,0.98) 72%, rgba(7,28,22,0))' }}>
          <div
            ref={barRef}
            className="flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          >
            {sections.map((s) => (
              <button
                key={s.id}
                ref={(el) => { chipRefs.current[s.id] = el; }}
                onClick={() => scrollTo(s.id)}
                className={chip(active === s.id)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 space-y-16">
          {loading ? (
            <p className="py-10 text-center text-[#A99F89]">Loading menu...</p>
          ) : (
            sections.map((s) => (
              <section
                key={s.id}
                data-section={s.id}
                ref={(el) => { sectionRefs.current[s.id] = el; }}
                style={{ scrollMarginTop: 'calc(var(--header-height) + 90px)' }}
              >
                {s.id !== 'popular' ? (
                  <div className="group relative mb-8 overflow-hidden rounded-[16px] border border-[rgba(255,210,74,0.35)] bg-[#0B211A]">
                    <img
                      src={s.image || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1400&q=80'}
                      alt={s.label}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-l from-[rgba(7,28,22,0.28)] via-[rgba(7,28,22,0.62)] to-[rgba(7,28,22,0.88)]" />
                    <div className="relative flex min-h-[170px] items-center justify-end px-8 py-8 sm:min-h-[200px] sm:px-12">
                      <div className="max-w-xl text-right">
                        <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(255,210,74,0.45)] text-[#FFD24A]">
                          <span className="text-sm">âœ¦</span>
                        </div>
                        <h2 className="font-playfair text-[clamp(36px,5vw,62px)] leading-none text-[#F2EBDD]">{s.label}</h2>
                        <p className="mt-3 font-playfair text-[18px] italic text-[#FFD24A]/90">{s.tagline}</p>
                        <div className="mt-5 flex justify-end">
                          <button type="button" onClick={() => scrollTo(s.id)} className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(255,210,74,0.55)] bg-[rgba(255,210,74,0.08)] text-[#FFD24A] transition hover:bg-[#FFD24A] hover:text-[#071C16]" aria-label={`View ${s.label}`}>
                            <ArrowRight size={18} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mb-8 border-b border-[rgba(255,210,74,0.2)] pb-5">
                    <p className="text-[12px] font-semibold uppercase tracking-[0.35em] text-[#FFD24A]/85">Guest Favorites</p>
                    <h2 className="mt-2 font-playfair text-[clamp(34px,4vw,54px)] text-[#F2EBDD]">{s.label}</h2>
                    <p className="mt-2 text-[16px] text-[#A99F89]">Our most loved dishes, ordered most often by guests.</p>
                  </div>
                )}

                <motion.div layout className="grid grid-cols-1 gap-[18px] md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                  {s.products.map((p) => <ProductCard key={p._id} product={p} variant="menu" />)}
                </motion.div>
              </section>
            ))
          )}
          {!loading && !sections.length && (
            <div className="rounded-[16px] border border-[rgba(255,210,74,0.25)] bg-[#0B211A] p-8 text-center text-[#A99F89]">
              No items available right now.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

