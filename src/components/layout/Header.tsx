import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Cpu,
  Phone,
  MessageSquare,
  Shield,
  Menu,
  X,
  Lock,
  UserCheck,
  ChevronRight,
  LogOut,
} from 'lucide-react';
import { useAuth } from '@/features/auth/context/AuthContext';
import { createWhatsAppLink } from '@/lib/formatting/formatters';

export const Header: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAdmin, isAuthorizedCustomer, signOut } = useAuth();

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Products', path: '/products' },
    { label: 'Categories', path: '/categories' },
    { label: 'CCTV Services', path: '/cctv-services' },
    { label: 'Reviews', path: '/reviews' },
    { label: 'Contact Us', path: '/contact' },
  ];

  const whatsappLink = createWhatsAppLink('+919825012345', 'Hello Galaxy Computers Gandhidham, I would like to enquire about your products and services.');

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm transition-all">
      {/* Top Bar for Local Store Info */}
      <div className="bg-navy-950 text-slate-300 text-xs py-2 px-4 border-b border-navy-800">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center space-x-2 text-center sm:text-left">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Local Store: Sector 1, Gandhidham, Gujarat</span>
            <span className="hidden md:inline text-slate-500">|</span>
            <span className="hidden md:inline">Mon–Sat: 10:00 AM – 8:30 PM</span>
          </div>

          <div className="flex items-center space-x-4">
            <a
              href="tel:+919825012345"
              className="flex items-center space-x-1.5 hover:text-white transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-brand-400" />
              <span>+91 98250 12345</span>
            </a>
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-1.5 hover:text-emerald-400 transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
              <span>WhatsApp</span>
            </a>

            {/* Quick Status / Account link */}
            {user ? (
              <div className="flex items-center space-x-2 pl-2 border-l border-navy-800">
                {isAdmin ? (
                  <Link
                    to="/admin"
                    className="inline-flex items-center text-xs font-semibold text-amber-400 hover:text-amber-300"
                  >
                    <Shield className="w-3.5 h-3.5 mr-1" />
                    Admin Panel
                  </Link>
                ) : (
                  <Link
                    to="/customer/account"
                    className="inline-flex items-center text-xs text-sky-400 hover:text-sky-300"
                  >
                    <UserCheck className="w-3.5 h-3.5 mr-1" />
                    {isAuthorizedCustomer ? 'Verified Client' : 'My Account'}
                  </Link>
                )}
                <button
                  onClick={() => signOut()}
                  className="text-slate-400 hover:text-red-400 ml-1"
                  title="Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <Link
                to="/customer/login"
                className="flex items-center space-x-1 text-slate-400 hover:text-white pl-2 border-l border-navy-800"
              >
                <Lock className="w-3 h-3" />
                <span>Client Login</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-tr from-navy-950 to-brand-700 flex items-center justify-center text-white shadow-md shadow-brand-500/10 group-hover:scale-105 transition-transform duration-200">
              <Cpu className="w-5 h-5 sm:w-6 sm:h-6 text-brand-300" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="font-extrabold text-lg sm:text-xl text-navy-950 tracking-tight">
                  Galaxy
                </span>
                <span className="font-extrabold text-lg sm:text-xl text-brand-600 tracking-tight">
                  Computers
                </span>
              </div>
              <p className="text-[10px] sm:text-xs text-slate-500 font-medium tracking-wide">
                Products & CCTV • Gandhidham
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'text-brand-600 bg-brand-50/70 font-semibold'
                      : 'text-slate-600 hover:text-navy-950 hover:bg-slate-100/70'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Action CTAs */}
          <div className="hidden sm:flex items-center space-x-3">
            <Link
              to="/cctv-services"
              className="inline-flex items-center justify-center text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3.5 py-2.5 rounded-lg border border-slate-200 transition-colors"
            >
              <Shield className="w-4 h-4 text-brand-600 mr-1.5" />
              CCTV Quote
            </Link>

            <Link
              to="/contact"
              className="inline-flex items-center justify-center text-xs sm:text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 px-4 py-2.5 rounded-lg shadow-sm border border-navy-800 transition-all active:scale-95"
            >
              <span>Get in Touch</span>
              <ChevronRight className="w-4 h-4 ml-1" />
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex lg:hidden items-center space-x-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none"
              aria-label="Toggle mobile navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-3 animate-in slide-in-from-top-2 duration-200">
          <nav className="flex flex-col space-y-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-lg text-sm font-medium ${
                    isActive
                      ? 'text-brand-600 bg-brand-50 font-semibold'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="pt-3 border-t border-slate-100 flex flex-col space-y-2">
            <Link
              to="/cctv-services"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full inline-flex items-center justify-center text-sm font-medium text-slate-800 bg-slate-100 py-2.5 rounded-lg"
            >
              <Shield className="w-4 h-4 text-brand-600 mr-2" />
              Book CCTV Site Visit
            </Link>
            <Link
              to="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full inline-flex items-center justify-center text-sm font-semibold text-white bg-navy-900 py-2.5 rounded-lg"
            >
              Contact Store Directly
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
