'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Calendar, Search, Filter, Sparkles } from 'lucide-react';
import { EventCard, EventCardProps } from '@/components/EventCard';

const CATEGORIES = [
  'All',
  'Bhajan Sandhya',
  'Satsang',
  'Janmashtami',
  'Navratri',
  'Mahaprasad',
  'Cultural Program',
  'Social Service',
  'Religious Function',
  'Other',
];

function EventsContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';

  const [events, setEvents] = useState<EventCardProps[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function fetchEvents() {
      try {
        setLoading(true);
        let url = `/api/events?category=${encodeURIComponent(selectedCategory)}`;
        if (searchQuery) {
          url += `&search=${encodeURIComponent(searchQuery)}`;
        }
        const res = await fetch(url);
        const data = await res.json();
        if (data.success) {
          setEvents(data.data || []);
        }
      } catch (err) {
        console.error('Failed to load events', err);
      } finally {
        setLoading(false);
      }
    }

    fetchEvents();
  }, [selectedCategory, searchQuery]);

  return (
    <div className="bg-[#FFFDD0] text-[#130906] min-h-screen pt-24 pb-20">
      {/* Banner */}
      <div className="bg-[#130906] text-[#FFFDD0] py-14 px-4 text-center border-b border-[#D4AF37]/30">
        <div className="max-w-4xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#FFD700] flex items-center justify-center gap-1.5">
            <Sparkles className="w-4 h-4" /> Devotional Gatherings
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-extrabold text-[#FFFDD0]">
            Society Programs & Utsavs
          </h1>
          <p className="text-sm sm:text-base text-[#FFFDD0]/80 max-w-xl mx-auto font-light">
            Discover upcoming Satsangs, festival celebrations, Annakut Mahaprasad, and community service activities.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Search & Category Filter Bar */}
        <div className="bg-[#1E0E0A] p-4 sm:p-6 rounded-3xl border border-[#D4AF37]/40 shadow-xl space-y-4">
          <div className="flex flex-col md:flex-row items-center gap-4">
            {/* Search input */}
            <div className="relative w-full md:w-1/3">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D4AF37]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search programs by title or location..."
                className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#130906] text-[#FFFDD0] border border-[#3D1E16] focus:border-[#D4AF37] text-xs outline-none placeholder-[#FFFDD0]/40"
              />
            </div>

            {/* Category pills */}
            <div className="flex items-center gap-2 overflow-x-auto w-full pb-2 md:pb-0 scrollbar-none">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                    selectedCategory === cat
                      ? 'bg-[#D4AF37] text-[#130906] shadow-md'
                      : 'bg-[#130906] text-[#FFFDD0]/80 hover:text-[#FFD700] border border-[#3D1E16]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Event Cards Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-96 rounded-2xl bg-[#29140E] animate-pulse" />
            ))}
          </div>
        ) : events.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {events.map((evt) => (
              <EventCard key={evt._id} {...evt} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-[#1E0E0A] rounded-3xl border border-[#3D1E16] text-[#FFFDD0] space-y-3">
            <Calendar className="w-12 h-12 text-[#D4AF37] mx-auto opacity-50" />
            <h3 className="font-serif text-xl font-bold">No programs found</h3>
            <p className="text-xs text-[#FFFDD0]/70">Try selecting a different category or clearing search query.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function EventsPage() {
  return (
    <Suspense fallback={<div className="bg-[#FFFDD0] min-h-screen pt-24 text-center">Loading Events...</div>}>
      <EventsContent />
    </Suspense>
  );
}
