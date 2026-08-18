'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Image as ImageIcon,
  Video,
  Upload,
  ArrowRight,
  Sparkles,
  Users,
  Megaphone,
  Heart,
  Sun,
  Camera,
  MapPin,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { EventCard } from '@/components/EventCard';
import { CommitteeCard } from '@/components/CommitteeCard';
import { LightboxModal, LightboxImage } from '@/components/LightboxModal';
import { VideoModal, VideoModalItem } from '@/components/VideoModal';

interface EventItem {
  _id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  date: string;
  startTime: string;
  location: string;
  coverImage: string;
  photoCount: number;
  videoCount: number;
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

interface CommitteeMemberItem {
  _id: string;
  name: string;
  designation: string;
  photo: string;
  bio?: string;
  phone?: string;
  email?: string;
  displayOrder: number;
}

interface AnnouncementItem {
  _id: string;
  title: string;
  description: string;
  priority: 'Normal' | 'Important' | 'Urgent';
  createdAt: string;
}

export default function HomePage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [photos, setPhotos] = useState<MediaItem[]>([]);
  const [videos, setVideos] = useState<MediaItem[]>([]);
  const [committee, setCommittee] = useState<CommitteeMemberItem[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Gallery Active Tab
  const [galleryTab, setGalleryTab] = useState<'photos' | 'videos'>('photos');

  // Lightbox & Video Player Modals
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [selectedVideo, setSelectedVideo] = useState<VideoModalItem | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);

        // Fetch events
        const resEvents = await fetch('/api/events');
        const jsonEvents = await resEvents.json();
        if (jsonEvents.success) {
          setEvents(jsonEvents.data || []);
        }

        // Fetch recent photos & videos
        const resPhotos = await fetch('/api/media?type=photo&limit=8');
        const jsonPhotos = await resPhotos.json();
        if (jsonPhotos.success) {
          setPhotos(jsonPhotos.data || []);
        }

        const resVideos = await fetch('/api/media?type=video&limit=6');
        const jsonVideos = await resVideos.json();
        if (jsonVideos.success) {
          setVideos(jsonVideos.data || []);
        }

        // Fetch committee
        const resCommittee = await fetch('/api/committee');
        const jsonCommittee = await resCommittee.json();
        if (jsonCommittee.success) {
          setCommittee(jsonCommittee.data || []);
        }

        // Fetch announcements
        const resAnnouncements = await fetch('/api/announcements?active=true');
        const jsonAnnouncements = await resAnnouncements.json();
        if (jsonAnnouncements.success) {
          setAnnouncements(jsonAnnouncements.data || []);
        }
      } catch (err) {
        console.error('Failed to load homepage data', err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const upcomingEvents = events.filter((e) => new Date(e.date) >= new Date()).slice(0, 6);
  const recentEvents = events.slice(0, 3);

  return (
    <div className="bg-[#FFFDD0] text-[#130906] min-h-screen pt-16">
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[90vh] flex items-center justify-center bg-[#130906] text-[#FFFDD0] overflow-hidden">
        {/* Hero Background Image & Gradient */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1609137144813-7d9921338f24?auto=format&fit=crop&w=2000&q=80"
            alt="Shreenath Bhakti Temple Hero"
            className="w-full h-full object-cover opacity-30 scale-105 animate-pulse duration-[10000ms]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#130906] via-[#130906]/70 to-[#130906]/50" />
        </div>

        {/* Decorative Indian Mantra Motif */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center space-y-6 py-20">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#FFD700] text-xs sm:text-sm font-semibold tracking-wide uppercase shadow-lg">
            <Sparkles className="w-4 h-4 text-[#FFD700]" />
            <span>Welcome to Shreenath Bhakti Society</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-[#FFFDD0] drop-shadow-2xl leading-tight">
            Preserving Devotion, <br />
            <span className="gold-gradient-text">Uniting Our Community</span>
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-xl text-[#FFFDD0]/80 leading-relaxed font-light">
            “Sharing spiritual joy, sacred memories, and celebrating every festival with love, harmony, and togetherness.”
          </p>

          <div className="pt-6 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/events"
              className="px-8 py-4 rounded-full bg-gradient-to-r from-[#E65100] via-[#F57C00] to-[#D4AF37] text-white font-bold text-base hover:shadow-2xl hover:scale-105 transition-all duration-300 flex items-center gap-2"
            >
              <Calendar className="w-5 h-5" />
              Explore Programs
            </Link>

            <Link
              href="/gallery"
              className="px-8 py-4 rounded-full bg-[#29140E] hover:bg-[#3D1E16] text-[#FFD700] border border-[#D4AF37]/40 font-bold text-base hover:scale-105 transition-all duration-300 flex items-center gap-2"
            >
              <ImageIcon className="w-5 h-5" />
              View Gallery
            </Link>

            <Link
              href="/upload"
              className="px-8 py-4 rounded-full bg-gradient-to-r from-[#800020] to-[#E65100] text-white font-bold text-base hover:scale-105 transition-all duration-300 flex items-center gap-2 shadow-lg"
            >
              <Upload className="w-5 h-5" />
              Upload Photos / Videos
            </Link>
          </div>
        </div>
      </section>

      {/* 2. ABOUT SOCIETY SECTION */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E65100]/10 border border-[#E65100]/30 text-[#E65100] text-xs font-bold uppercase tracking-widest">
              <Sun className="w-4 h-4 text-[#E65100]" /> Our Vision & Mission
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#130906]">
              A Vibrant Center for Spiritual Harmony & Social Service
            </h2>

            <p className="text-gray-700 leading-relaxed text-base sm:text-lg">
              Shreenath Bhakti Society was established with the blessings of Lord Shreenathji to foster spiritual enrichment, traditional values, and community welfare. We organize regular Satsangs, grand Janmashtami and Navratri festivals, Annakut Mahaprasad, and charitable social drives.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-[#FFFDF0] border border-[#D4AF37]/40 shadow-sm space-y-1">
                <h4 className="font-bold text-[#800020] text-lg">25+ Years</h4>
                <p className="text-xs text-gray-600">Devotional Service</p>
              </div>
              <div className="p-4 rounded-2xl bg-[#FFFDF0] border border-[#D4AF37]/40 shadow-sm space-y-1">
                <h4 className="font-bold text-[#E65100] text-lg">10,000+</h4>
                <p className="text-xs text-gray-600">Community Devotees</p>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#130906] text-[#FFD700] hover:bg-[#800020] font-semibold text-sm transition-all"
              >
                <span>Read Full Story</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="relative z-10 rounded-3xl overflow-hidden shadow-2xl border-4 border-[#D4AF37]/40">
              <img
                src="https://images.unsplash.com/photo-1545232979-fbf59632118a?auto=format&fit=crop&w=1000&q=80"
                alt="Devotees in temple"
                className="w-full h-[400px] object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -left-6 z-20 bg-[#29140E] text-[#FFFDD0] p-6 rounded-3xl border-2 border-[#D4AF37] max-w-xs shadow-2xl hidden sm:block">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-8 h-8 text-[#FFD700]" />
                <div>
                  <h5 className="font-serif font-bold text-sm text-[#FFD700]">Open Community Platform</h5>
                  <p className="text-xs text-[#FFFDD0]/80">Upload & share your program memories directly with everyone.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. UPCOMING PROGRAMS SECTION */}
      <section className="py-20 bg-[#130906] text-[#FFFDD0] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <span className="text-xs uppercase font-bold tracking-widest text-[#D4AF37] flex items-center gap-1.5">
                <Calendar className="w-4 h-4" /> Devotional Events
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#FFFDD0] mt-1">
                Upcoming Society Programs
              </h2>
            </div>
            <Link
              href="/events"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#FFD700] hover:bg-[#D4AF37] hover:text-[#130906] font-bold text-xs transition-all"
            >
              <span>View All Programs</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-96 rounded-2xl bg-[#29140E] animate-pulse" />
              ))}
            </div>
          ) : upcomingEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {upcomingEvents.map((evt) => (
                <EventCard key={evt._id} {...evt} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-[#29140E] rounded-3xl border border-[#3D1E16] space-y-3">
              <p className="text-[#FFFDD0]/80 font-medium">No upcoming events scheduled right now.</p>
              <p className="text-xs text-[#D4AF37]">Check back soon or view our past programs gallery!</p>
            </div>
          )}
        </div>
      </section>

      {/* 4. RECENT COMPLETED EVENTS */}
      {recentEvents.length > 0 && (
        <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
          <div className="text-center space-y-2">
            <span className="text-xs uppercase font-bold tracking-widest text-[#E65100]">Sacred Highlights</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#130906]">Recently Completed Programs</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {recentEvents.map((evt) => (
              <div
                key={evt._id}
                className="bg-[#FFFDF0] rounded-2xl overflow-hidden border border-[#D4AF37]/40 shadow-md hover:shadow-xl transition-all space-y-4 p-4 flex flex-col justify-between"
              >
                <div className="relative h-48 rounded-xl overflow-hidden">
                  <img src={evt.coverImage} alt={evt.title} className="w-full h-full object-cover" />
                  <div className="absolute top-2 right-2 bg-[#130906]/80 text-[#FFD700] text-xs px-2.5 py-1 rounded-full border border-[#D4AF37]/40 font-semibold">
                    {evt.category}
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="font-serif font-bold text-lg text-[#130906] line-clamp-1">{evt.title}</h3>
                  <div className="flex items-center gap-4 text-xs text-gray-600">
                    <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-[#E65100]" /> {new Date(evt.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-[#E65100]" /> {evt.location}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-3 border-t border-[#D4AF37]/20 text-[#800020] font-semibold">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1"><Camera className="w-3.5 h-3.5" /> {evt.photoCount} Photos</span>
                    <span className="flex items-center gap-1"><Video className="w-3.5 h-3.5" /> {evt.videoCount} Videos</span>
                  </div>
                  <Link href={`/events/${evt.slug}`} className="hover:underline flex items-center gap-1 text-[#E65100]">
                    Gallery <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. LATEST GALLERY GRID */}
      <section className="py-20 bg-[#1E0E0A] text-[#FFFDD0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 border-b border-white/10 pb-6">
            <div>
              <span className="text-xs uppercase font-bold tracking-widest text-[#D4AF37]">Visual Memories</span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#FFFDD0] mt-1">Latest Devotional Gallery</h2>
            </div>

            {/* Photos vs Videos Tabs */}
            <div className="flex bg-[#130906] p-1.5 rounded-full border border-[#D4AF37]/40">
              <button
                onClick={() => setGalleryTab('photos')}
                className={`px-5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${
                  galleryTab === 'photos'
                    ? 'bg-[#D4AF37] text-[#130906] shadow'
                    : 'text-[#FFFDD0]/70 hover:text-[#FFD700]'
                }`}
              >
                <ImageIcon className="w-4 h-4" /> Photos ({photos.length})
              </button>
              <button
                onClick={() => setGalleryTab('videos')}
                className={`px-5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${
                  galleryTab === 'videos'
                    ? 'bg-[#E65100] text-white shadow'
                    : 'text-[#FFFDD0]/70 hover:text-[#FFD700]'
                }`}
              >
                <Video className="w-4 h-4" /> Videos ({videos.length})
              </button>
            </div>
          </div>

          {/* Gallery Items Grid */}
          {galleryTab === 'photos' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {photos.map((item, idx) => (
                <div
                  key={item._id}
                  onClick={() => {
                    setLightboxIndex(idx);
                    setLightboxOpen(true);
                  }}
                  className="group relative h-56 rounded-2xl overflow-hidden cursor-pointer border border-[#3D1E16] hover:border-[#D4AF37] transition-all duration-300 shadow-md"
                >
                  <img
                    src={item.url}
                    alt={item.caption || 'Gallery photo'}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#130906] via-transparent to-transparent opacity-0 group-hover:opacity-90 transition-opacity p-4 flex flex-col justify-end text-xs">
                    <p className="font-bold text-[#FFD700] line-clamp-1">{item.caption || 'Devotional Memory'}</p>
                    <p className="text-[#FFFDD0]/80 text-[10px]">By: {item.uploaderName || 'Devotee'}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {videos.map((item) => (
                <div
                  key={item._id}
                  onClick={() => setSelectedVideo(item)}
                  className="group relative h-60 rounded-2xl overflow-hidden cursor-pointer bg-[#29140E] border border-[#3D1E16] hover:border-[#E65100] transition-all shadow-md"
                >
                  <img
                    src={item.thumbnail || 'https://images.unsplash.com/photo-1545232979-fbf59632118a?auto=format&fit=crop&w=600&q=80'}
                    alt={item.caption || 'Video'}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-[#130906]/40 group-hover:bg-[#130906]/60 transition-colors flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-[#E65100] text-white flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                      <Video className="w-7 h-7 ml-0.5" />
                    </div>
                  </div>
                  <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-[#130906] to-transparent text-xs space-y-1">
                    <p className="font-bold text-[#FFD700] line-clamp-1">{item.caption || 'Devotional Video'}</p>
                    <p className="text-[#FFFDD0]/70 text-[11px]">Uploaded by: {item.uploaderName || 'Devotee'}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="text-center pt-6">
            <Link
              href="/gallery"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#E65100] text-[#130906] font-extrabold text-sm hover:scale-105 transition-all shadow-xl"
            >
              <span>View Complete Gallery</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. COMMITTEE MEMBERS SECTION */}
      {committee.length > 0 && (
        <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-2">
            <span className="text-xs uppercase font-bold tracking-widest text-[#800020] flex items-center justify-center gap-1.5">
              <Users className="w-4 h-4" /> Society Leadership
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#130906]">Managing Committee</h2>
            <p className="text-sm text-gray-600 max-w-2xl mx-auto">
              Dedicated members serving Shreenath Bhakti Society with humility and commitment.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {committee.slice(0, 6).map((member) => (
              <CommitteeCard key={member._id} {...member} />
            ))}
          </div>

          <div className="text-center">
            <Link
              href="/committee"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#130906] text-[#FFD700] font-bold text-xs uppercase tracking-wider hover:bg-[#800020] transition-colors"
            >
              <span>View All Committee Members</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      )}

      {/* 7. ANNOUNCEMENTS SECTION */}
      {announcements.length > 0 && (
        <section className="py-16 bg-[#FFFDF0] border-t border-[#D4AF37]/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-[#E65100] text-white shadow-lg">
                <Megaphone className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h3 className="font-serif text-2xl font-bold text-[#130906]">Latest Announcements</h3>
                <p className="text-xs text-gray-600">Important notices for society members & devotees</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {announcements.slice(0, 3).map((item) => (
                <div
                  key={item._id}
                  className="bg-white p-6 rounded-2xl border-l-4 border-l-[#E65100] border-y border-r border-gray-200 shadow-sm space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                        item.priority === 'Urgent'
                          ? 'bg-red-100 text-red-700'
                          : item.priority === 'Important'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {item.priority}
                    </span>
                    <span className="text-xs text-gray-400">
                      {new Date(item.createdAt).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                  <h4 className="font-bold text-[#130906] text-base">{item.title}</h4>
                  <p className="text-xs text-gray-600 leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. CALL TO ACTION */}
      <section className="py-20 bg-gradient-to-r from-[#800020] via-[#E65100] to-[#130906] text-[#FFFDD0] text-center relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 relative z-10 space-y-6">
          <Heart className="w-12 h-12 text-[#FFD700] mx-auto animate-bounce" />
          <h2 className="font-serif text-3xl sm:text-5xl font-extrabold drop-shadow">
            Be a Part of Our Bhakti and Community Journey
          </h2>
          <p className="text-base sm:text-lg text-[#FFFDD0]/90 max-w-2xl mx-auto font-light">
            Whether you attend our divine Satsangs or capture cherished moments, every memory enriches our devotional family.
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/events"
              className="px-8 py-3.5 rounded-full bg-[#FFD700] text-[#130906] font-bold text-sm hover:scale-105 transition-all shadow-xl"
            >
              Explore All Programs
            </Link>
            <Link
              href="/upload"
              className="px-8 py-3.5 rounded-full bg-white/10 border border-[#FFD700]/50 text-[#FFFDD0] hover:bg-white/20 font-bold text-sm hover:scale-105 transition-all"
            >
              Upload Memories Now
            </Link>
          </div>
        </div>
      </section>

      {/* Lightbox & Video Player Modals */}
      <LightboxModal
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        images={photos.map((p) => ({
          _id: p._id,
          url: p.url,
          caption: p.caption,
          uploaderName: p.uploaderName,
          createdAt: p.createdAt,
          eventTitle: p.eventTitle,
        }))}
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
