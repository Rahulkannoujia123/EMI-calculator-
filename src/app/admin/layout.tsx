'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Calendar,
  Image as ImageIcon,
  Users,
  Megaphone,
  Mail,
  LogOut,
  Globe,
  Menu,
  X,
  Shield,
  Sparkles,
} from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Exclude admin login page from sidebar layout
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/admin/login');
    } catch (err) {
      console.error('Logout error', err);
    }
  };

  const navItems = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Programs Management', href: '/admin/events', icon: Calendar },
    { name: 'Photos & Videos', href: '/admin/media', icon: ImageIcon },
    { name: 'Committee Members', href: '/admin/committee', icon: Users },
    { name: 'Announcements', href: '/admin/announcements', icon: Megaphone },
    { name: 'Contact Messages', href: '/admin/messages', icon: Mail },
  ];

  return (
    <div className="bg-[#130906] text-[#FFFDD0] min-h-screen flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-[#1E0E0A] border-r border-[#3D1E16] shrink-0 min-h-screen p-5 justify-between">
        <div className="space-y-8">
          {/* Admin Header Branding */}
          <Link href="/admin" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-full bg-[#D4AF37] flex items-center justify-center text-[#130906] font-bold shadow-md">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif font-bold text-base text-[#FFD700]">Shreenath Admin</h2>
              <p className="text-[10px] uppercase tracking-widest text-[#FFFDD0]/60">Society Portal</p>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="space-y-1.5 text-xs font-semibold">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all ${
                    isActive
                      ? 'bg-[#D4AF37] text-[#130906] font-extrabold shadow-lg'
                      : 'text-[#FFFDD0]/80 hover:bg-[#29140E] hover:text-[#FFD700]'
                  }`}
                >
                  <item.icon className={`w-4 h-4 ${isActive ? 'text-[#130906]' : 'text-[#D4AF37]'}`} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="pt-6 border-t border-[#3D1E16] space-y-2">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#29140E] text-[#FFFDD0]/80 hover:text-[#FFD700] text-xs transition-colors"
          >
            <Globe className="w-4 h-4 text-[#D4AF37]" />
            <span>View Public Website</span>
          </Link>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl bg-red-950/60 hover:bg-red-900 text-red-200 text-xs font-bold transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout Session</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-[#1E0E0A] border-b border-[#3D1E16]">
        <div className="flex items-center gap-2">
          <Shield className="w-6 h-6 text-[#FFD700]" />
          <span className="font-serif font-bold text-sm text-[#FFD700]">Shreenath Admin</span>
        </div>
        <button
          onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          className="p-2 rounded-xl bg-[#29140E] text-[#FFD700]"
        >
          {mobileSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div className="md:hidden bg-[#1E0E0A] border-b border-[#3D1E16] p-4 space-y-2 animate-in slide-in-from-top duration-300">
          <nav className="space-y-1 text-xs">
            {navItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setMobileSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl ${
                  pathname === item.href ? 'bg-[#D4AF37] text-[#130906] font-bold' : 'text-[#FFFDD0]'
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.name}
              </Link>
            ))}
          </nav>
          <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
            <Link
              href="/"
              target="_blank"
              className="py-2.5 rounded-xl bg-[#29140E] text-center text-xs text-[#FFD700] flex items-center justify-center gap-2"
            >
              <Globe className="w-4 h-4" /> Live Website
            </Link>
            <button
              onClick={handleLogout}
              className="py-2.5 rounded-xl bg-red-950 text-red-200 text-xs font-bold flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </div>
      )}

      {/* Main Admin Content Body */}
      <main className="flex-grow p-4 sm:p-8 max-w-7xl mx-auto w-full overflow-x-hidden">{children}</main>
    </div>
  );
}
