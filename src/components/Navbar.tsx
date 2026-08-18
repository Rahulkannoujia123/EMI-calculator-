'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Upload, Shield, Sun, Sparkles, Image, Calendar, Users, Megaphone, PhoneCall } from 'lucide-react';

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', href: '/', icon: Sun },
    { name: 'About', href: '/about', icon: Sparkles },
    { name: 'Programs', href: '/events', icon: Calendar },
    { name: 'Gallery', href: '/gallery', icon: Image },
    { name: 'Committee', href: '/committee', icon: Users },
    { name: 'Announcements', href: '/announcements', icon: Megaphone },
    { name: 'Contact', href: '/contact', icon: PhoneCall },
  ];

  const isAdminPage = pathname.startsWith('/admin');

  if (isAdminPage) {
    return null; // Admin uses its own sidebar dashboard layout
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#130906]/95 backdrop-blur-md py-3 shadow-xl border-b border-[#D4AF37]/30'
          : 'bg-gradient-to-b from-[#130906]/90 via-[#130906]/60 to-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo & Brand Name */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-[#E65100] via-[#D4AF37] to-[#800020] p-0.5 shadow-lg group-hover:scale-105 transition-transform duration-300">
              <div className="w-full h-full bg-[#130906] rounded-full flex items-center justify-center text-[#FFD700] font-bold text-xl">
                🕉️
              </div>
            </div>
            <div>
              <span className="block font-serif text-lg sm:text-xl font-bold tracking-tight text-[#FFFDD0] group-hover:text-[#FFD700] transition-colors">
                Shreenath Bhakti
              </span>
              <span className="block text-[10px] sm:text-xs font-semibold uppercase tracking-widest text-[#D4AF37]">
                Society Platform
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`px-3 py-2 rounded-full text-sm font-medium transition-all duration-200 flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-[#D4AF37]/20 text-[#FFD700] border border-[#D4AF37]/40 shadow-sm'
                      : 'text-[#FFFDD0]/80 hover:text-[#FFD700] hover:bg-white/5'
                  }`}
                >
                  <link.icon className={`w-4 h-4 ${isActive ? 'text-[#FFD700]' : 'text-[#D4AF37]'}`} />
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Action Buttons */}
          <div className="hidden lg:flex items-center gap-3">
            <Link
              href="/upload"
              className="px-4 py-2 rounded-full bg-gradient-to-r from-[#E65100] to-[#F57C00] text-white font-semibold text-sm hover:from-[#F57C00] hover:to-[#E65100] transition-all shadow-md hover:shadow-lg flex items-center gap-2 hover:scale-105 active:scale-95"
            >
              <Upload className="w-4 h-4 animate-bounce" />
              Upload Media
            </Link>

            <Link
              href="/admin/login"
              className="p-2 rounded-full text-[#FFFDD0]/70 hover:text-[#FFD700] hover:bg-white/10 transition-colors border border-transparent hover:border-[#D4AF37]/30"
              title="Admin Login"
            >
              <Shield className="w-5 h-5" />
            </Link>
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex lg:hidden items-center gap-2">
            <Link
              href="/upload"
              className="px-3 py-1.5 rounded-full bg-gradient-to-r from-[#E65100] to-[#F57C00] text-white font-semibold text-xs flex items-center gap-1 shadow"
            >
              <Upload className="w-3.5 h-3.5" />
              Upload
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-[#FFFDD0] hover:bg-white/10 focus:outline-none"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6 text-[#FFD700]" /> : <Menu className="w-6 h-6 text-[#FFD700]" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#130906] border-b border-[#D4AF37]/30 px-4 pt-3 pb-6 space-y-2 animate-in slide-in-from-top duration-300">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-base font-medium transition-colors ${
                  isActive
                    ? 'bg-[#D4AF37]/20 text-[#FFD700] border border-[#D4AF37]/40'
                    : 'text-[#FFFDD0]/90 hover:bg-white/5 hover:text-[#FFD700]'
                }`}
              >
                <link.icon className="w-5 h-5 text-[#D4AF37]" />
                {link.name}
              </Link>
            );
          })}
          <div className="pt-4 border-t border-white/10 flex flex-col gap-2">
            <Link
              href="/upload"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#E65100] to-[#F57C00] text-white font-bold text-center flex items-center justify-center gap-2 shadow-lg"
            >
              <Upload className="w-5 h-5" />
              Upload Photos / Videos
            </Link>
            <Link
              href="/admin/login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full py-2.5 rounded-xl border border-[#D4AF37]/40 text-[#FFD700] font-medium text-center flex items-center justify-center gap-2 hover:bg-[#D4AF37]/10"
            >
              <Shield className="w-4 h-4" />
              Admin Portal
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
