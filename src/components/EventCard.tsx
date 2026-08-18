'use client';

import React from 'react';
import Link from 'next/link';
import { Calendar, MapPin, Clock, Camera, Video, ArrowRight } from 'lucide-react';

export interface EventCardProps {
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
  photoCount?: number;
  videoCount?: number;
}

export function EventCard({
  title,
  slug,
  description,
  category,
  date,
  startTime,
  location,
  coverImage,
  photoCount = 0,
  videoCount = 0,
}: EventCardProps) {
  // Format Date gracefully
  const formattedDate = new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="group bg-[#29140E] rounded-2xl overflow-hidden border border-[#3D1E16] hover:border-[#D4AF37]/60 shadow-lg hover:shadow-2xl transition-all duration-300 flex flex-col h-full transform hover:-translate-y-1">
      {/* Image Banner */}
      <div className="relative h-52 overflow-hidden">
        {/* Category Badge */}
        <div className="absolute top-3 left-3 z-10 px-3 py-1 rounded-full bg-[#130906]/85 backdrop-blur-md border border-[#D4AF37]/40 text-[#FFD700] text-xs font-semibold shadow">
          {category}
        </div>

        {/* Media Counts Badge */}
        <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
          {photoCount > 0 && (
            <span className="flex items-center gap-1 bg-[#130906]/80 backdrop-blur-md px-2.5 py-1 rounded-full text-xs font-medium text-[#FFFDD0] border border-white/10">
              <Camera className="w-3.5 h-3.5 text-[#D4AF37]" /> {photoCount}
            </span>
          )}
          {videoCount > 0 && (
            <span className="flex items-center gap-1 bg-[#130906]/80 backdrop-blur-md px-2.5 py-1 rounded-full text-xs font-medium text-[#FFFDD0] border border-white/10">
              <Video className="w-3.5 h-3.5 text-[#E65100]" /> {videoCount}
            </span>
          )}
        </div>

        {/* Cover Image with Zoom Effect */}
        <img
          src={coverImage}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#29140E] via-transparent to-transparent opacity-80" />
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-grow justify-between space-y-4">
        <div className="space-y-2">
          <h3 className="font-serif text-lg font-bold text-[#FFFDD0] group-hover:text-[#FFD700] transition-colors line-clamp-2">
            {title}
          </h3>

          <div className="flex flex-wrap items-center gap-y-1.5 gap-x-4 text-xs text-[#FFFDD0]/70">
            <div className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>{formattedDate}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>{startTime}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-[#FFFDD0]/60 line-clamp-1">
            <MapPin className="w-3.5 h-3.5 text-[#E65100] shrink-0" />
            <span>{location}</span>
          </div>

          <p className="text-sm text-[#FFFDD0]/80 line-clamp-2 leading-relaxed pt-1">
            {description}
          </p>
        </div>

        {/* Card Footer Button */}
        <div className="pt-2 border-t border-[#3D1E16]">
          <Link
            href={`/events/${slug}`}
            className="w-full py-2.5 rounded-xl bg-[#1E0E0A] hover:bg-[#D4AF37] text-[#FFD700] hover:text-[#130906] font-semibold text-xs flex items-center justify-center gap-2 transition-all duration-200 border border-[#D4AF37]/30 hover:border-transparent"
          >
            <span>View Details & Gallery</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
