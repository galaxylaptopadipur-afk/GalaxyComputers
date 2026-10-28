import React from 'react';
import { Link } from 'react-router-dom';
import {
  Cpu,
  MapPin,
  Phone,
  Mail,
  Clock,
  Shield,
  MessageSquare,
  Lock,
  ArrowRight,
} from 'lucide-react';
import { createWhatsAppLink } from '@/lib/formatting/formatters';

export const Footer: React.FC = () => {
  const whatsappUrl = createWhatsAppLink(
    '+919825012345',
    'Hello Galaxy Computers Gandhidham, I would like to enquire about your products/services.'
  );

  return (
    <footer className="bg-navy-950 text-slate-300 border-t border-navy-900 mt-20">
      {/* Upper Footer: Highlights */}
      <div className="border-b border-navy-900/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-start space-x-4">
              <div className="w-10 h-10 rounded-lg bg-navy-800 text-brand-400 flex items-center justify-center flex-shrink-0">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-white font-semibold text-sm">Genuine & Certified Hardware</h4>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Every laptop, SSD, RAM module, and charger is thoroughly diagnostics-tested before delivery in Gandhidham.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="w-10 h-10 rounded-lg bg-navy-800 text-brand-400 flex items-center justify-center flex-shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-white font-semibold text-sm">Local Gandhidham & Kutch Support</h4>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Fast on-site CCTV site visits and desktop repairs across Gandhidham, Adipur, Kandla, and nearby industrial zones.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="w-10 h-10 rounded-lg bg-navy-800 text-emerald-400 flex items-center justify-center flex-shrink-0">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-white font-semibold text-sm">Direct Owner Negotiation</h4>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  No automated middlemen. Enquire directly to negotiate custom package deals and B2B commercial quotes.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links & Contact */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Column 1: Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-500 to-brand-700 flex items-center justify-center text-white shadow-sm">
                <Cpu className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl text-white tracking-tight">
                Galaxy <span className="text-brand-400">Computers</span>
              </span>
            </Link>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Your trusted local technology partner in Gandhidham, Gujarat. Specializing in computer accessories, quality business laptops, custom desktop PCs, and end-to-end CCTV camera surveillance systems.
            </p>
            <div className="flex items-center space-x-3 pt-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center text-xs font-medium text-emerald-400 hover:text-emerald-300 bg-emerald-950/60 border border-emerald-800/60 px-3 py-1.5 rounded-lg transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5 mr-1.5" />
                Chat on WhatsApp
              </a>
              <a
                href="tel:+919825012345"
                className="inline-flex items-center text-xs font-medium text-slate-300 hover:text-white bg-navy-900 border border-navy-800 px-3 py-1.5 rounded-lg transition-colors"
              >
                <Phone className="w-3.5 h-3.5 mr-1.5 text-brand-400" />
                Call Store
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Explore</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/products" className="text-slate-400 hover:text-white transition-colors">
                  Product Catalogue
                </Link>
              </li>
              <li>
                <Link to="/categories" className="text-slate-400 hover:text-white transition-colors">
                  All Categories
                </Link>
              </li>
              <li>
                <Link to="/cctv-services" className="text-slate-400 hover:text-white transition-colors">
                  CCTV Camera Services
                </Link>
              </li>
              <li>
                <Link to="/reviews" className="text-slate-400 hover:text-white transition-colors">
                  Customer Reviews
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-slate-400 hover:text-white transition-colors">
                  Contact Store
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Hardware Solutions */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Categories</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/products?category=c1111111-1111-1111-1111-111111111111" className="text-slate-400 hover:text-white transition-colors">
                  Laptops & Desktops
                </Link>
              </li>
              <li>
                <Link to="/products?category=c2222222-2222-2222-2222-222222222222" className="text-slate-400 hover:text-white transition-colors">
                  CCTV & Surveillance
                </Link>
              </li>
              <li>
                <Link to="/products?category=c3333333-3333-3333-3333-333333333333" className="text-slate-400 hover:text-white transition-colors">
                  RAM & SSD Storage
                </Link>
              </li>
              <li>
                <Link to="/products?category=c4444444-4444-4444-4444-444444444444" className="text-slate-400 hover:text-white transition-colors">
                  Chargers & Adapters
                </Link>
              </li>
              <li>
                <Link to="/products?category=c7777777-7777-7777-7777-777777777777" className="text-slate-400 hover:text-white transition-colors">
                  Networking & Wi-Fi
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Hours */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Store Address</h4>
            <div className="space-y-2.5 text-xs text-slate-400">
              <div className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-brand-400 flex-shrink-0 mt-0.5" />
                <span>
                  Shop No. 12, Ground Floor, Commercial Complex, Near Oslo Cinema Road, Sector 1, Gandhidham, Kutch, Gujarat 370201
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-brand-400 flex-shrink-0" />
                <span>Mon–Sat: 10:00 AM – 8:30 PM (Sun Closed)</span>
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-brand-400 flex-shrink-0" />
                <span>info@galaxycomputers-gandhidham.com</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar: Copyright & Portals */}
      <div className="border-t border-navy-900 bg-navy-950/80 py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} Galaxy Computers — Gandhidham, Gujarat. All rights reserved.</p>
          <div className="flex items-center space-x-4">
            <Link to="/customer/login" className="hover:text-slate-400 transition-colors flex items-center">
              <Lock className="w-3 h-3 mr-1" />
              Verified Client Portal
            </Link>
            <span>•</span>
            <Link to="/admin/login" className="hover:text-amber-400 transition-colors flex items-center">
              <Shield className="w-3 h-3 mr-1 text-amber-500" />
              Store Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
