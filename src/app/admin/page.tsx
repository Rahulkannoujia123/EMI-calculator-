'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Camera,
  Video,
  Users,
  Megaphone,
  Mail,
  Plus,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

interface DashboardStats {
  totalEvents: number;
  upcomingEvents: number;
  totalPhotos: number;
  totalVideos: number;
  committeeMembers: number;
  announcements: number;
  unreadMessages: number;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalEvents: 0,
    upcomingEvents: 0,
    totalPhotos: 0,
    totalVideos: 0,
    committeeMembers: 0,
    announcements: 0,
    unreadMessages: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboardStats() {
      try {
        setLoading(true);

        const [resEvents, resPhotos, resVideos, resCommittee, resAnnouncements, resMessages] = await Promise.all([
          fetch('/api/events'),
          fetch('/api/media?type=photo'),
          fetch('/api/media?type=video'),
          fetch('/api/committee'),
          fetch('/api/announcements'),
          fetch('/api/contact'),
        ]);

        const [jsonEvents, jsonPhotos, jsonVideos, jsonCommittee, jsonAnnouncements, jsonMessages] = await Promise.all([
          resEvents.json(),
          resPhotos.json(),
          resVideos.json(),
          resCommittee.json(),
          resAnnouncements.json(),
          resMessages.json(),
        ]);

        const eventsList = jsonEvents.data || [];
        const upcomingCount = eventsList.filter((e: { date: string }) => new Date(e.date) >= new Date()).length;
        const messagesList = jsonMessages.data || [];
        const unreadCount = messagesList.filter((m: { status: string }) => m.status === 'unread').length;

        setStats({
          totalEvents: eventsList.length,
          upcomingEvents: upcomingCount,
          totalPhotos: (jsonPhotos.data || []).length,
          totalVideos: (jsonVideos.data || []).length,
          committeeMembers: (jsonCommittee.data || []).length,
          announcements: (jsonAnnouncements.data || []).length,
          unreadMessages: unreadCount,
        });
      } catch (err) {
        console.error('Failed to load dashboard stats', err);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardStats();
  }, []);

  const statCards = [
    {
      title: 'Total Programs',
      value: stats.totalEvents,
      subtitle: `${stats.upcomingEvents} Upcoming`,
      icon: Calendar,
      color: 'from-[#E65100] to-[#F57C00]',
      href: '/admin/events',
    },
    {
      title: 'Photos Uploaded',
      value: stats.totalPhotos,
      subtitle: 'Public & Admin photos',
      icon: Camera,
      color: 'from-[#D4AF37] to-[#AA7C11]',
      href: '/admin/media',
    },
    {
      title: 'Videos Uploaded',
      value: stats.totalVideos,
      subtitle: 'Devotional video memories',
      icon: Video,
      color: 'from-[#800020] to-[#6B001A]',
      href: '/admin/media',
    },
    {
      title: 'Committee Members',
      value: stats.committeeMembers,
      subtitle: 'Board & Trustees',
      icon: Users,
      color: 'from-[#29140E] to-[#3D1E16]',
      href: '/admin/committee',
    },
    {
      title: 'Active Notices',
      value: stats.announcements,
      subtitle: 'Published announcements',
      icon: Megaphone,
      color: 'from-[#D4AF37]/80 to-[#E65100]',
      href: '/admin/announcements',
    },
    {
      title: 'Contact Messages',
      value: stats.unreadMessages,
      subtitle: `${stats.unreadMessages} Unread messages`,
      icon: Mail,
      color: 'from-[#800020] to-[#E65100]',
      href: '/admin/messages',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Top Welcome Banner */}
      <div className="bg-[#1E0E0A] p-6 sm:p-8 rounded-3xl border border-[#D4AF37]/40 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#FFD700] text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> Jai Shree Krishna
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#FFFDD0]">
            Shreenath Bhakti Admin Portal
          </h1>
          <p className="text-xs text-[#FFFDD0]/70">
            Welcome! Manage society programs, photo/video galleries, announcements, and committee members.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            href="/admin/events"
            className="px-4 py-2.5 rounded-xl bg-[#E65100] text-white font-bold text-xs flex items-center gap-2 hover:bg-[#F57C00] transition-colors shadow-md"
          >
            <Plus className="w-4 h-4" /> Add New Program
          </Link>
          <Link
            href="/admin/media"
            className="px-4 py-2.5 rounded-xl bg-[#29140E] text-[#FFD700] border border-[#D4AF37]/40 font-bold text-xs flex items-center gap-2 hover:bg-[#3D1E16] transition-colors"
          >
            <Camera className="w-4 h-4" /> Manage Media
          </Link>
        </div>
      </div>

      {/* Animated Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading
          ? [1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-40 rounded-3xl bg-[#1E0E0A] animate-pulse border border-[#3D1E16]" />
            ))
          : statCards.map((card) => (
              <Link
                key={card.title}
                href={card.href}
                className="group relative bg-[#1E0E0A] rounded-3xl p-6 border border-[#3D1E16] hover:border-[#D4AF37] transition-all duration-300 shadow-xl hover:-translate-y-1 overflow-hidden flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#FFFDD0]/70">{card.title}</span>
                  <div className={`p-3 rounded-2xl bg-gradient-to-tr ${card.color} text-white shadow-lg group-hover:scale-110 transition-transform`}>
                    <card.icon className="w-5 h-5" />
                  </div>
                </div>

                <div className="py-2">
                  <p className="font-serif text-3xl font-extrabold text-[#FFD700]">{card.value}</p>
                  <p className="text-[11px] text-[#FFFDD0]/60 mt-0.5">{card.subtitle}</p>
                </div>

                <div className="pt-2 border-t border-white/5 flex items-center justify-end text-xs text-[#D4AF37] font-semibold gap-1 group-hover:translate-x-1 transition-transform">
                  <span>Manage</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            ))}
      </div>

      {/* Direct Media Upload Policy Info Card */}
      <div className="bg-[#29140E] p-6 rounded-3xl border border-[#D4AF37]/30 shadow-lg space-y-3">
        <div className="flex items-center gap-3 text-[#FFD700]">
          <ShieldCheck className="w-6 h-6" />
          <h3 className="font-serif font-bold text-lg">Direct Public Upload Policy</h3>
        </div>
        <p className="text-xs text-[#FFFDD0]/80 leading-relaxed">
          Public uploads from society members are published immediately into selected event galleries without pending approval workflows. As an administrator, you maintain full control to edit captions, reassign events, or delete inappropriate media items in the <Link href="/admin/media" className="text-[#FFD700] underline font-bold">Photos & Videos</Link> section.
        </p>
      </div>
    </div>
  );
}
