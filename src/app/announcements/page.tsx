'use client';

import React, { useState, useEffect } from 'react';
import { Megaphone, Calendar, AlertTriangle, Bell, Sparkles } from 'lucide-react';

interface AnnouncementItem {
  _id: string;
  title: string;
  description: string;
  image?: string;
  priority: 'Normal' | 'Important' | 'Urgent';
  createdAt: string;
}

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAnnouncements() {
      try {
        setLoading(true);
        const res = await fetch('/api/announcements?active=true');
        const data = await res.json();
        if (data.success) {
          setAnnouncements(data.data || []);
        }
      } catch (err) {
        console.error('Failed to fetch announcements', err);
      } finally {
        setLoading(false);
      }
    }

    fetchAnnouncements();
  }, []);

  return (
    <div className="bg-[#FFFDD0] text-[#130906] min-h-screen pt-24 pb-20">
      {/* Header */}
      <div className="bg-[#130906] text-[#FFFDD0] py-14 px-4 text-center border-b border-[#D4AF37]/30">
        <div className="max-w-4xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#FFD700] flex items-center justify-center gap-1.5">
            <Megaphone className="w-4 h-4" /> Society Bulletin
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-extrabold text-[#FFFDD0]">
            Official Announcements
          </h1>
          <p className="text-sm sm:text-base text-[#FFFDD0]/80 max-w-xl mx-auto font-light">
            Stay updated with vital circulars, registration notices, and temple schedule updates.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-32 rounded-2xl bg-white border border-gray-200 animate-pulse" />
            ))}
          </div>
        ) : announcements.length > 0 ? (
          announcements.map((item) => (
            <div
              key={item._id}
              className={`p-6 sm:p-8 rounded-3xl bg-white border shadow-md space-y-4 transition-all hover:shadow-lg ${
                item.priority === 'Urgent'
                  ? 'border-l-8 border-l-red-600 border-gray-200'
                  : item.priority === 'Important'
                  ? 'border-l-8 border-l-[#E65100] border-gray-200'
                  : 'border-l-8 border-l-[#D4AF37] border-gray-200'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`text-xs font-extrabold uppercase px-3 py-1 rounded-full flex items-center gap-1 ${
                    item.priority === 'Urgent'
                      ? 'bg-red-100 text-red-700'
                      : item.priority === 'Important'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {item.priority === 'Urgent' && <AlertTriangle className="w-3.5 h-3.5" />}
                  {item.priority} Priority
                </span>

                <span className="text-xs text-gray-500 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(item.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </div>

              <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#130906]">{item.title}</h3>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{item.description}</p>

              {item.image && (
                <div className="pt-2 max-w-md rounded-2xl overflow-hidden border">
                  <img src={item.image} alt={item.title} className="w-full h-auto object-cover" />
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="text-center py-16 bg-white rounded-3xl border border-gray-200 space-y-2">
            <Bell className="w-12 h-12 text-[#D4AF37] mx-auto opacity-50" />
            <h3 className="font-serif text-lg font-bold text-[#130906]">No Active Announcements</h3>
            <p className="text-xs text-gray-500">There are no active notices right now.</p>
          </div>
        )}
      </div>
    </div>
  );
}
