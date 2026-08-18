'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { Calendar, Clock, MapPin, Camera, Video, Upload, ArrowLeft, User, Sparkles } from 'lucide-react';
import { LightboxModal, LightboxImage } from '@/components/LightboxModal';
import { VideoModal, VideoModalItem } from '@/components/VideoModal';

interface EventDetail {
  _id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  date: string;
  startTime: string;
  endTime?: string;
  location: string;
  coverImage: string;
  photoCount: number;
  videoCount: number;
  photos: LightboxImage[];
  videos: VideoModalItem[];
}

export default function EventDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = use(params);
  const slug = resolvedParams.slug;

  const [event, setEvent] = useState<EventDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'photos' | 'videos'>('photos');

  // Modals
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [selectedVideo, setSelectedVideo] = useState<VideoModalItem | null>(null);

  useEffect(() => {
    async function fetchEventDetails() {
      try {
        setLoading(true);
        const res = await fetch(`/api/events/${slug}`);
        const data = await res.json();
        if (data.success) {
          setEvent(data.data);
        }
      } catch (err) {
        console.error('Failed to load event details', err);
      } finally {
        setLoading(false);
      }
    }

    if (slug) {
      fetchEventDetails();
    }
  }, [slug]);

  if (loading) {
    return (
      <div className="bg-[#FFFDD0] min-h-screen pt-28 pb-20 px-4 max-w-5xl mx-auto space-y-6">
        <div className="h-80 bg-[#29140E] rounded-3xl animate-pulse" />
        <div className="h-20 bg-[#29140E] rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="bg-[#FFFDD0] min-h-screen pt-32 pb-20 px-4 text-center space-y-4">
        <h2 className="font-serif text-2xl font-bold text-[#130906]">Program Not Found</h2>
        <p className="text-xs text-gray-600">The program you are looking for does not exist or has been removed.</p>
        <Link href="/events" className="inline-block px-6 py-2.5 rounded-full bg-[#130906] text-[#FFD700] text-xs font-bold">
          Back to All Programs
        </Link>
      </div>
    );
  }

  const formattedDate = new Date(event.date).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="bg-[#FFFDD0] text-[#130906] min-h-screen pt-20 pb-20">
      {/* Cover Hero */}
      <div className="relative h-[60vh] min-h-[400px] w-full bg-[#130906] text-[#FFFDD0] overflow-hidden">
        <img src={event.coverImage} alt={event.title} className="w-full h-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#130906] via-[#130906]/60 to-transparent" />

        <div className="absolute top-6 left-6 z-10">
          <Link
            href="/events"
            className="px-4 py-2 rounded-full bg-[#130906]/80 text-[#FFD700] border border-[#D4AF37]/40 text-xs font-semibold flex items-center gap-2 hover:bg-[#D4AF37] hover:text-[#130906] transition-all"
          >
            <ArrowLeft className="w-4 h-4" /> All Programs
          </Link>
        </div>

        <div className="absolute bottom-8 inset-x-0 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <span className="px-3 py-1 rounded-full bg-[#E65100] text-white text-xs font-bold uppercase tracking-wider">
            {event.category}
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-extrabold text-[#FFFDD0] drop-shadow-lg">
            {event.title}
          </h1>

          <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-xs sm:text-sm text-[#FFD700] font-medium pt-1">
            <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-[#E65100]" /> {formattedDate}</span>
            <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-[#E65100]" /> {event.startTime} {event.endTime && `- ${event.endTime}`}</span>
            <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-[#E65100]" /> {event.location}</span>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {/* Description & Upload CTA Bar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4 bg-white p-6 sm:p-8 rounded-3xl border border-[#D4AF37]/30 shadow-md">
            <h3 className="font-serif text-xl font-bold text-[#130906]">About This Program</h3>
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{event.description}</p>
          </div>

          <div className="bg-[#130906] text-[#FFFDD0] p-6 sm:p-8 rounded-3xl border border-[#D4AF37]/50 shadow-xl flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[#FFD700]">
                <Sparkles className="w-5 h-5" />
                <h4 className="font-serif font-bold text-lg">Share Your Memories</h4>
              </div>
              <p className="text-xs text-[#FFFDD0]/80 leading-relaxed">
                Did you attend {event.title}? Upload your photos and videos to publish them immediately in this event gallery!
              </p>
            </div>

            <Link
              href={`/upload?eventId=${event._id}`}
              className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#E65100] to-[#F57C00] text-white font-bold text-xs uppercase tracking-wider text-center flex items-center justify-center gap-2 hover:scale-105 transition-all shadow-lg"
            >
              <Upload className="w-4 h-4" />
              Upload Photos / Videos
            </Link>
          </div>
        </div>

        {/* Event Gallery Section */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#D4AF37]/30 pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#E65100]">Program Memories</span>
              <h2 className="font-serif text-2xl font-bold text-[#130906]">Photo & Video Gallery</h2>
            </div>

            <div className="flex bg-[#130906] p-1.5 rounded-full border border-[#D4AF37]/40">
              <button
                onClick={() => setActiveTab('photos')}
                className={`px-5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${
                  activeTab === 'photos'
                    ? 'bg-[#D4AF37] text-[#130906]'
                    : 'text-[#FFFDD0]/70 hover:text-[#FFD700]'
                }`}
              >
                <Camera className="w-4 h-4" /> Photos ({event.photos?.length || 0})
              </button>
              <button
                onClick={() => setActiveTab('videos')}
                className={`px-5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${
                  activeTab === 'videos'
                    ? 'bg-[#E65100] text-white'
                    : 'text-[#FFFDD0]/70 hover:text-[#FFD700]'
                }`}
              >
                <Video className="w-4 h-4" /> Videos ({event.videos?.length || 0})
              </button>
            </div>
          </div>

          {activeTab === 'photos' ? (
            event.photos && event.photos.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {event.photos.map((item, idx) => (
                  <div
                    key={item._id}
                    onClick={() => {
                      setLightboxIndex(idx);
                      setLightboxOpen(true);
                    }}
                    className="group relative h-52 rounded-2xl overflow-hidden cursor-pointer border border-gray-200 hover:border-[#D4AF37] transition-all shadow"
                  >
                    <img src={item.url} alt={item.caption || 'Photo'} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#130906] via-transparent to-transparent opacity-0 group-hover:opacity-90 transition-opacity p-3 flex flex-col justify-end text-xs text-[#FFFDD0]">
                      <p className="font-bold text-[#FFD700] line-clamp-1">{item.caption || 'Devotional Photo'}</p>
                      <p className="text-[10px] text-[#FFFDD0]/80">By: {item.uploaderName || 'Devotee'}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-3xl border border-gray-200 space-y-2">
                <p className="text-sm text-gray-600 font-medium">No photos uploaded for this program yet.</p>
                <p className="text-xs text-[#E65100]">Be the first to share your memories!</p>
              </div>
            )
          ) : event.videos && event.videos.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {event.videos.map((item) => (
                <div
                  key={item._id}
                  onClick={() => setSelectedVideo(item)}
                  className="group relative h-56 rounded-2xl overflow-hidden cursor-pointer bg-[#130906] border border-gray-200 hover:border-[#E65100] transition-all shadow"
                >
                  <img
                    src={item.thumbnail || 'https://images.unsplash.com/photo-1545232979-fbf59632118a?auto=format&fit=crop&w=600&q=80'}
                    alt={item.caption || 'Video'}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-[#130906]/40 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-[#E65100] text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                      <Video className="w-6 h-6 ml-0.5" />
                    </div>
                  </div>
                  <div className="absolute bottom-0 inset-x-0 p-3 bg-gradient-to-t from-[#130906] text-xs text-[#FFFDD0]">
                    <p className="font-bold text-[#FFD700] line-clamp-1">{item.caption || 'Program Video'}</p>
                    <p className="text-[10px] text-[#FFFDD0]/70 flex items-center gap-1">
                      <User className="w-3 h-3" /> {item.uploaderName || 'Devotee'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-3xl border border-gray-200 space-y-2">
              <p className="text-sm text-gray-600 font-medium">No videos uploaded for this program yet.</p>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox & Video Player Modals */}
      <LightboxModal
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        images={(event.photos || []).map((p) => ({ ...p, eventTitle: event.title }))}
        currentIndex={lightboxIndex}
      />

      <VideoModal
        isOpen={!!selectedVideo}
        onClose={() => setSelectedVideo(null)}
        video={selectedVideo ? { ...selectedVideo, eventTitle: event.title } : null}
      />
    </div>
  );
}
