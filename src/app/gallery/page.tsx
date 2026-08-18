'use client';

import React, { useState, useEffect } from 'react';
import { Camera, Video, Filter, Sparkles, Image as ImageIcon } from 'lucide-react';
import { LightboxModal, LightboxImage } from '@/components/LightboxModal';
import { VideoModal, VideoModalItem } from '@/components/VideoModal';

interface EventOption {
  _id: string;
  title: string;
}

interface MediaItem {
  _id: string;
  type: 'photo' | 'video';
  url: string;
  thumbnail?: string;
  caption?: string;
  uploaderName?: string;
  createdAt?: string;
  eventTitle?: string;
}

export default function GalleryPage() {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [events, setEvents] = useState<EventOption[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [activeTab, setActiveTab] = useState<'all' | 'photo' | 'video'>('all');
  const [selectedEventId, setSelectedEventId] = useState<string>('all');

  // Modals
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [selectedVideo, setSelectedVideo] = useState<VideoModalItem | null>(null);

  useEffect(() => {
    async function fetchEvents() {
      try {
        const res = await fetch('/api/events');
        const data = await res.json();
        if (data.success) {
          setEvents(data.data || []);
        }
      } catch (err) {
        console.error('Failed to load events for gallery filter', err);
      }
    }
    fetchEvents();
  }, []);

  useEffect(() => {
    async function fetchMedia() {
      try {
        setLoading(true);
        let url = `/api/media?type=${activeTab}&eventId=${selectedEventId}`;
        const res = await fetch(url);
        const data = await res.json();
        if (data.success) {
          setMedia(data.data || []);
        }
      } catch (err) {
        console.error('Failed to load gallery media', err);
      } finally {
        setLoading(false);
      }
    }

    fetchMedia();
  }, [activeTab, selectedEventId]);

  const photosOnly = media.filter((m) => m.type === 'photo');

  return (
    <div className="bg-[#FFFDD0] text-[#130906] min-h-screen pt-24 pb-20">
      {/* Banner */}
      <div className="bg-[#130906] text-[#FFFDD0] py-14 px-4 text-center border-b border-[#D4AF37]/30">
        <div className="max-w-4xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#FFD700] flex items-center justify-center gap-1.5">
            <Sparkles className="w-4 h-4" /> Society Archives
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-extrabold text-[#FFFDD0]">
            Photo & Video Gallery
          </h1>
          <p className="text-sm sm:text-base text-[#FFFDD0]/80 max-w-xl mx-auto font-light">
            Explore memories uploaded by devotees across all Shreenath Bhakti Society programs.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Controls Bar */}
        <div className="bg-[#1E0E0A] p-4 sm:p-6 rounded-3xl border border-[#D4AF37]/40 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Media Type Tabs */}
          <div className="flex bg-[#130906] p-1.5 rounded-full border border-[#3D1E16] w-full md:w-auto justify-center">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'all'
                  ? 'bg-[#D4AF37] text-[#130906]'
                  : 'text-[#FFFDD0]/70 hover:text-[#FFD700]'
              }`}
            >
              <ImageIcon className="w-4 h-4" /> All Media
            </button>
            <button
              onClick={() => setActiveTab('photo')}
              className={`px-5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'photo'
                  ? 'bg-[#D4AF37] text-[#130906]'
                  : 'text-[#FFFDD0]/70 hover:text-[#FFD700]'
              }`}
            >
              <Camera className="w-4 h-4" /> Photos
            </button>
            <button
              onClick={() => setActiveTab('video')}
              className={`px-5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'video'
                  ? 'bg-[#E65100] text-white'
                  : 'text-[#FFFDD0]/70 hover:text-[#FFD700]'
              }`}
            >
              <Video className="w-4 h-4" /> Videos
            </button>
          </div>

          {/* Event Filter Dropdown */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            <Filter className="w-4 h-4 text-[#D4AF37]" />
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="w-full md:w-64 px-4 py-2.5 rounded-full bg-[#130906] text-[#FFFDD0] border border-[#3D1E16] focus:border-[#D4AF37] text-xs font-medium outline-none"
            >
              <option value="all">Filter by Program: All Events</option>
              {events.map((evt) => (
                <option key={evt._id} value={evt._id}>
                  {evt.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Media Grid */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="h-56 rounded-2xl bg-[#29140E] animate-pulse" />
            ))}
          </div>
        ) : media.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {media.map((item, idx) => {
              if (item.type === 'photo') {
                const photoIdx = photosOnly.findIndex((p) => p._id === item._id);
                return (
                  <div
                    key={item._id}
                    onClick={() => {
                      setLightboxIndex(photoIdx >= 0 ? photoIdx : 0);
                      setLightboxOpen(true);
                    }}
                    className="group relative h-56 sm:h-64 rounded-2xl overflow-hidden cursor-pointer bg-[#29140E] border border-gray-200 hover:border-[#D4AF37] transition-all duration-300 shadow-md hover:shadow-xl"
                  >
                    <img
                      src={item.url}
                      alt={item.caption || 'Devotional Photo'}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#130906] via-transparent to-transparent opacity-0 group-hover:opacity-95 transition-opacity p-4 flex flex-col justify-end text-xs text-[#FFFDD0]">
                      <span className="text-[10px] uppercase tracking-wider text-[#D4AF37] font-bold">
                        {item.eventTitle || 'Society Program'}
                      </span>
                      <p className="font-serif font-bold text-[#FFD700] line-clamp-1">{item.caption || 'Photo Memory'}</p>
                      <p className="text-[11px] text-[#FFFDD0]/80">By: {item.uploaderName || 'Devotee'}</p>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={item._id}
                  onClick={() => setSelectedVideo(item)}
                  className="group relative h-56 sm:h-64 rounded-2xl overflow-hidden cursor-pointer bg-[#130906] border border-gray-200 hover:border-[#E65100] transition-all duration-300 shadow-md hover:shadow-xl"
                >
                  <img
                    src={item.thumbnail || 'https://images.unsplash.com/photo-1545232979-fbf59632118a?auto=format&fit=crop&w=600&q=80'}
                    alt={item.caption || 'Devotional Video'}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-[#130906]/40 flex items-center justify-center">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#E65100] text-white flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                      <Video className="w-6 h-6 sm:w-7 sm:h-7 ml-0.5" />
                    </div>
                  </div>
                  <div className="absolute bottom-0 inset-x-0 p-3 bg-gradient-to-t from-[#130906] text-xs text-[#FFFDD0] space-y-0.5">
                    <span className="text-[10px] uppercase tracking-wider text-[#FFD700] font-bold">
                      {item.eventTitle || 'Society Program'}
                    </span>
                    <p className="font-bold line-clamp-1">{item.caption || 'Video Memory'}</p>
                    <p className="text-[10px] text-[#FFFDD0]/70">By: {item.uploaderName || 'Devotee'}</p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-200 space-y-3">
            <Camera className="w-12 h-12 text-[#D4AF37] mx-auto opacity-50" />
            <h3 className="font-serif text-xl font-bold text-[#130906]">No media found in gallery</h3>
            <p className="text-xs text-gray-500">Try selecting another filter or program.</p>
          </div>
        )}
      </div>

      {/* Lightbox & Video Player Modals */}
      <LightboxModal
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        images={photosOnly}
        currentIndex={lightboxIndex}
      />

      <VideoModal
        isOpen={!!selectedVideo}
        onClose={() => setSelectedVideo(null)}
        video={selectedVideo}
      />
    </div>
  );
}
