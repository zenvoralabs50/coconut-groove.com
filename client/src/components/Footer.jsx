import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Facebook, MapPin, Phone, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-[rgba(255,210,74,0.35)] bg-[#111111] text-[#F2EBDD]">
      <div className="container-page grid gap-10 py-12 md:grid-cols-4">
        <div>
          <div className="font-display text-2xl text-[#FFD24A]">Coconut Grove</div>
          <p className="mt-3 text-sm text-[#F2EBDD]/70">A premium dining experience where crafted flavors, warm hospitality, and elegant ambiance come together.</p>
        </div>
        <div>
          <h4 className="font-semibold text-[#FFD24A]">Explore</h4>
          <ul className="mt-3 space-y-2 text-sm text-[#F2EBDD]/80">
            <li><Link to="/menu" className="hover:text-[#FFD24A]">Menu</Link></li>
            <li><Link to="/about" className="hover:text-[#FFD24A]">About Us</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-[#FFD24A]">Contact</h4>
          <ul className="mt-3 space-y-2 text-sm text-[#F2EBDD]/80">
            <li className="flex gap-2"><MapPin size={16} className="mt-0.5 text-[#FFD24A]"/> <a href="https://maps.app.goo.gl/nkV6HbgyCusZRTfZ6" target="_blank" rel="noreferrer" className="hover:text-[#FFD24A]">12 Garden Avenue, Lahore, Pakistan</a></li>
            <li className="flex gap-2"><Phone size={16} className="text-[#FFD24A]"/> +92 300 1234567</li>
            <li className="flex gap-2"><Mail size={16} className="text-[#FFD24A]"/> hello@coconutgrove.pk</li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-[#FFD24A]">Hours</h4>
          <p className="mt-3 text-sm text-[#F2EBDD]/80">Mon–Thu: 12:00 PM – 11:00 PM<br/>Fri–Sun: 12:00 PM – 12:00 AM</p>
          <div className="mt-4 flex gap-3">
            <a href="#" aria-label="Instagram" className="rounded-full border border-[rgba(255,210,74,0.35)] bg-white/5 p-2 text-[#FFD24A] hover:bg-[#FFD24A] hover:text-[#111111]"><Instagram size={16}/></a>
            <a href="#" aria-label="Facebook" className="rounded-full border border-[rgba(255,210,74,0.35)] bg-white/5 p-2 text-[#FFD24A] hover:bg-[#FFD24A] hover:text-[#111111]"><Facebook size={16}/></a>
          </div>
        </div>
      </div>
      <div className="border-t border-[rgba(255,210,74,0.2)] py-4 text-center text-xs text-[#F2EBDD]/55">© {new Date().getFullYear()} Coconut Grove. All rights reserved.</div>
    </footer>
  );
}
