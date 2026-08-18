'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, MapPin, Phone, Mail, ChevronRight, Sparkles } from 'lucide-react';

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith('/admin')) return null;

  return (
    <footer className="bg-[#130906] text-[#FFFDD0] border-t border-[#D4AF37]/30 pt-16 pb-8 relative overflow-hidden">
      {/* Devotional Decorative Accent */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-1 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent opacity-50" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#D4AF37] flex items-center justify-center text-[#130906] text-xl font-bold shadow-md">
                🕉️
              </div>
              <div>
                <h3 className="font-serif text-xl font-bold text-[#FFD700]">Shreenath Bhakti</h3>
                <p className="text-xs uppercase tracking-widest text-[#D4AF37]">Society Platform</p>
              </div>
            </div>
            <p className="text-sm text-[#FFFDD0]/80 leading-relaxed">
              Fostering spiritual growth, devotion to Lord Shreenathji, cultural heritage, and harmonious community service.
            </p>
            <div className="flex items-center gap-2 text-xs text-[#D4AF37] bg-[#29140E] p-2.5 rounded-lg border border-[#3D1E16]">
              <Sparkles className="w-4 h-4 text-[#FFD700]" />
              <span>Jai Shree Krishna • Radhe Radhe</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="font-serif text-lg font-semibold text-[#FFD700] border-b border-[#D4AF37]/30 pb-2">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-sm text-[#FFFDD0]/80">
              <li>
                <Link href="/" className="hover:text-[#FFD700] flex items-center gap-2 transition-colors">
                  <ChevronRight className="w-3.5 h-3.5 text-[#D4AF37]" /> Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#FFD700] flex items-center gap-2 transition-colors">
                  <ChevronRight className="w-3.5 h-3.5 text-[#D4AF37]" /> About Society
                </Link>
              </li>
              <li>
                <Link href="/events" className="hover:text-[#FFD700] flex items-center gap-2 transition-colors">
                  <ChevronRight className="w-3.5 h-3.5 text-[#D4AF37]" /> Devotional Programs
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-[#FFD700] flex items-center gap-2 transition-colors">
                  <ChevronRight className="w-3.5 h-3.5 text-[#D4AF37]" /> Photo & Video Gallery
                </Link>
              </li>
              <li>
                <Link href="/committee" className="hover:text-[#FFD700] flex items-center gap-2 transition-colors">
                  <ChevronRight className="w-3.5 h-3.5 text-[#D4AF37]" /> Managing Committee
                </Link>
              </li>
            </ul>
          </div>

          {/* Key Categories */}
          <div className="space-y-4">
            <h4 className="font-serif text-lg font-semibold text-[#FFD700] border-b border-[#D4AF37]/30 pb-2">
              Program Categories
            </h4>
            <ul className="space-y-2 text-sm text-[#FFFDD0]/80">
              <li>
                <Link href="/events?category=Janmashtami" className="hover:text-[#FFD700] transition-colors">
                  Janmashtami Mahotsav
                </Link>
              </li>
              <li>
                <Link href="/events?category=Navratri" className="hover:text-[#FFD700] transition-colors">
                  Navratri Garba Raas
                </Link>
              </li>
              <li>
                <Link href="/events?category=Bhajan+Sandhya" className="hover:text-[#FFD700] transition-colors">
                  Monthly Bhajan Sandhya
                </Link>
              </li>
              <li>
                <Link href="/events?category=Mahaprasad" className="hover:text-[#FFD700] transition-colors">
                  Annakut & Mahaprasad
                </Link>
              </li>
              <li>
                <Link href="/events?category=Social+Service" className="hover:text-[#FFD700] transition-colors">
                  Social Service & Health Camps
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-4">
            <h4 className="font-serif text-lg font-semibold text-[#FFD700] border-b border-[#D4AF37]/30 pb-2">
              Contact Us
            </h4>
            <div className="space-y-3 text-sm text-[#FFFDD0]/80">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
                <span>Shreenath Bhakti Society Complex, Bhakti Dham Road, Sector 12, India</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span>+91 98250 12345 / +91 98250 23456</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span>contact@shreenathbhakti.org</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#FFFDD0]/60 gap-4">
          <p>© {new Date().getFullYear()} Shreenath Bhakti Society. All rights reserved.</p>
          <div className="flex items-center gap-1">
            <span>Built with devotion and care for the community</span>
            <Heart className="w-3.5 h-3.5 text-[#E65100] fill-[#E65100]" />
          </div>
          <Link href="/admin/login" className="hover:text-[#FFD700] underline">
            Admin Access
          </Link>
        </div>
      </div>
    </footer>
  );
}
