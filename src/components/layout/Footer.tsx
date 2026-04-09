import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, ArrowRight, Globe, Rss } from 'lucide-react';

const Footer: React.FC = () => (
  <footer className="bg-brand-dark text-white">
    {/* Newsletter */}
    <div className="border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row items-center gap-6 justify-between">
          <div>
            <h3 className="font-display font-bold text-2xl mb-2">Stay ahead with VSK</h3>
            <p className="text-white/60 text-sm">Get travel deals, new services, and product drops straight to your inbox.</p>
          </div>
          <form className="flex gap-3 w-full lg:w-auto">
            <input
              type="email"
              placeholder="Your email address"
              className="flex-1 lg:w-72 px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-sm text-white placeholder-white/50 focus:outline-none focus:border-primary-400 focus:bg-white/15"
            />
            <button type="submit" className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-primary-600 to-teal-600 rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity flex-shrink-0">
              Subscribe <ArrowRight size={14} />
            </button>
          </form>
        </div>
      </div>
    </div>

    {/* Main Links */}
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
        {/* Brand */}
        <div className="col-span-2 lg:col-span-1">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-600 to-teal-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-base">V</span>
            </div>
            <span className="font-display font-bold text-xl">VSK.</span>
          </div>
          <p className="text-white/60 text-sm leading-relaxed mb-5">
            Pakistan's unified travel marketplace — book services and shop travel products in one seamless experience.
          </p>
          <div className="flex gap-3">
            {[Globe, Mail, Rss, Phone].map((Icon, i) => (
              <a key={i} href="#" className="w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center hover:bg-primary-600 transition-colors">
                <Icon size={16} />
              </a>
            ))}
          </div>
        </div>

        {/* Services */}
        <div>
          <h4 className="font-semibold text-sm text-white mb-4">Services</h4>
          <ul className="space-y-3">
            {['Accommodation', 'Food Services', 'Visa Services', 'Documentation', 'All Services'].map((s) => (
              <li key={s}>
                <Link to={`/services/${s.toLowerCase().replace(/\s+/g,'-')}`} className="text-white/60 text-sm hover:text-white transition-colors">
                  {s}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Products */}
        <div>
          <h4 className="font-semibold text-sm text-white mb-4">Products</h4>
          <ul className="space-y-3">
            {['Travel Accessories', 'Clothing', 'Dry Fruits', 'Travel Essentials', 'All Products'].map((s) => (
              <li key={s}>
                <Link to="/products" className="text-white/60 text-sm hover:text-white transition-colors">
                  {s}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Company */}
        <div>
          <h4 className="font-semibold text-sm text-white mb-4">Company</h4>
          <ul className="space-y-3">
            {['About VSK', 'Careers', 'Press', 'Blog', 'Partner With Us'].map((s) => (
              <li key={s}>
                <Link to="/about" className="text-white/60 text-sm hover:text-white transition-colors">{s}</Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="font-semibold text-sm text-white mb-4">Contact</h4>
          <ul className="space-y-3">
            <li className="flex items-center gap-2 text-white/60 text-sm">
              <MapPin size={14} className="text-primary-400 flex-shrink-0" />
              Islamabad, Pakistan
            </li>
            <li>
              <a href="mailto:hello@vsk.pk" className="flex items-center gap-2 text-white/60 hover:text-white text-sm transition-colors">
                <Mail size={14} className="text-primary-400" />
                hello@vsk.pk
              </a>
            </li>
            <li>
              <a href="tel:+925133334444" className="flex items-center gap-2 text-white/60 hover:text-white text-sm transition-colors">
                <Phone size={14} className="text-primary-400" />
                +92 51 3333 4444
              </a>
            </li>
          </ul>

          <div className="mt-5">
            <h4 className="font-semibold text-sm text-white mb-3">We accept</h4>
            <div className="flex flex-wrap gap-2">
              {['Visa', 'JazzCash', 'EasyPaisa', 'COD'].map((m) => (
                <span key={m} className="px-2.5 py-1 bg-white/10 rounded-lg text-xs text-white/70 font-medium">{m}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>

    {/* Bottom */}
    <div className="border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row justify-between items-center gap-3">
        <p className="text-white/50 text-xs">© 2026 VSK. All rights reserved. Made in Pakistan 🇵🇰</p>
        <div className="flex gap-5">
          {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map((l) => (
            <Link key={l} to="/" className="text-white/50 text-xs hover:text-white transition-colors">{l}</Link>
          ))}
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
