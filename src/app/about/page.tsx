'use client';

import React from 'react';
import Link from 'next/link';
import { Sun, Heart, Users, Sparkles, ShieldCheck, ArrowRight, Award } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="bg-[#FFFDD0] text-[#130906] min-h-screen pt-24 pb-20">
      {/* Page Header */}
      <div className="bg-[#130906] text-[#FFFDD0] py-16 px-4 text-center border-b border-[#D4AF37]/30 relative">
        <div className="max-w-4xl mx-auto space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-[#FFD700] flex items-center justify-center gap-1.5">
            <Sparkles className="w-4 h-4" /> About Our Community
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-extrabold text-[#FFFDD0]">
            Shreenath Bhakti Society
          </h1>
          <p className="text-base sm:text-lg text-[#FFFDD0]/80 max-w-2xl mx-auto font-light">
            Dedicated to spiritual enrichment, cultural heritage, and harmonious community service under the divine blessings of Lord Shreenathji.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        {/* Mission & Vision Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="text-xs uppercase font-extrabold tracking-widest text-[#E65100]">Our Sacred Purpose</span>
            <h2 className="font-serif text-3xl font-bold text-[#130906]">Nurturing Faith, Tradition & Togetherness</h2>
            <p className="text-gray-700 leading-relaxed">
              Shreenath Bhakti Society was established with the vision of creating a vibrant spiritual haven where families and devotees gather to celebrate sacred Indian traditions, express pure devotion, and serve society.
            </p>
            <p className="text-gray-700 leading-relaxed">
              Over the last two decades, our society has grown into a cherished institution hosting grand festival celebrations, daily prayer sessions, educational Satsangs, and regular charitable social initiatives.
            </p>
          </div>

          <div className="rounded-3xl overflow-hidden border-4 border-[#D4AF37]/40 shadow-2xl">
            <img
              src="https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80"
              alt="Temple celebration"
              className="w-full h-[380px] object-cover"
            />
          </div>
        </div>

        {/* 4 Pillars Grid */}
        <div className="space-y-8">
          <div className="text-center">
            <span className="text-xs uppercase font-bold tracking-widest text-[#800020]">Pillars of Shreenath Bhakti</span>
            <h2 className="font-serif text-3xl font-bold text-[#130906] mt-1">Our Core Values</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-[#D4AF37]/30 shadow-md space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#E65100]/10 text-[#E65100] flex items-center justify-center font-bold">
                <Sun className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-lg text-[#130906]">Spiritual Satsang</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Regular Bhajans, Kirtans, and Shrimad Bhagwat Katha discourses by revered spiritual masters.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-[#D4AF37]/30 shadow-md space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#D4AF37]/20 text-[#800020] flex items-center justify-center font-bold">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-lg text-[#130906]">Cultural Heritage</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Preserving authentic Garba, Janmashtami Jhulan Yatra, and traditional classical art forms.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-[#D4AF37]/30 shadow-md space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#800020]/10 text-[#800020] flex items-center justify-center font-bold">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-lg text-[#130906]">Community Service</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Annual blood donation drives, free health checkups, food distribution, and student scholarships.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-[#D4AF37]/30 shadow-md space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#130906]/10 text-[#130906] flex items-center justify-center font-bold">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-lg text-[#130906]">Inclusive Unity</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Bringing people of all ages together to share memories, build bonds, and uplift one another.
              </p>
            </div>
          </div>
        </div>

        {/* CTA Banner */}
        <div className="bg-[#130906] text-[#FFFDD0] rounded-3xl p-8 sm:p-12 text-center space-y-6 border border-[#D4AF37]/50 shadow-2xl">
          <Award className="w-12 h-12 text-[#FFD700] mx-auto" />
          <h2 className="font-serif text-3xl font-bold text-[#FFD700]">Connect with Shreenath Bhakti Society</h2>
          <p className="text-sm text-[#FFFDD0]/80 max-w-xl mx-auto">
            Explore our scheduled programs, view photo archives, or share your own festival memories with the entire community.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              href="/events"
              className="px-6 py-3 rounded-full bg-[#E65100] hover:bg-[#F57C00] text-white font-bold text-xs uppercase tracking-wider transition-all"
            >
              View Programs
            </Link>
            <Link
              href="/upload"
              className="px-6 py-3 rounded-full bg-[#D4AF37] hover:bg-[#FFD700] text-[#130906] font-bold text-xs uppercase tracking-wider transition-all"
            >
              Upload Memories
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
