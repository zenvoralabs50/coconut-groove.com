import React from 'react';

export default function About() {
  return (
    <div className="page-luxe-bg">
      <div className="py-14 text-center" style={{ background: 'linear-gradient(180deg, rgba(7,28,22,0.35) 0%, rgba(7,28,22,0) 100%)' }}>
        <div className="container-page">
          <p className="text-sm uppercase tracking-[0.25em] text-[#FFD24A]">Our Story</p>
          <h1 className="mt-2 font-display text-4xl text-[#F2EBDD] sm:text-5xl">About Coconut Grove</h1>
        </div>
      </div>
      <div className="container-page grid gap-10 py-12 lg:grid-cols-2 lg:items-center">
        <div>
          <h2 className="font-display text-3xl text-[#F2EBDD]">A Place for Flavor, Craft, and Connection</h2>
          <p className="mt-4 text-[#F2EBDD]/75 leading-relaxed">Coconut Grove was founded on a simple belief: great food should feel both comforting and exceptional. We bring together premium ingredients, time-honored techniques, and contemporary presentation to create dishes worth gathering for.</p>
          <p className="mt-3 text-[#F2EBDD]/75 leading-relaxed">From our smoky BBQ and desi specialties to continental classics and handcrafted desserts, every plate is prepared with care. Whether you're dining in, picking up, or ordering delivery, we aim to deliver the same warmth and quality every time.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[['Quality','Carefully sourced ingredients'],['Craft','Experienced, passionate chefs'],['Care','Hospitality at every step']].map(([t,d])=>(
              <div key={t} className="card p-4"><div className="font-semibold text-[#F2EBDD]">{t}</div><div className="text-sm text-[#F2EBDD]/65">{d}</div></div>
            ))}
          </div>
        </div>
        <img src="https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1200&q=80" alt="Coconut Grove" className="rounded-3xl border border-[rgba(255,210,74,0.2)] shadow-soft" />
      </div>
    </div>
  );
}
