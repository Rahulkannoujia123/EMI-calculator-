'use client';

import React from 'react';
import { Award, Phone, Mail } from 'lucide-react';

export interface CommitteeCardProps {
  _id: string;
  name: string;
  designation: 'Chairman' | 'Secretary' | 'Treasurer' | 'Vice Chairman' | 'Joint Secretary' | 'Committee Member' | string;
  photo: string;
  bio?: string;
  phone?: string;
  email?: string;
  displayOrder?: number;
}

export function CommitteeCard({ name, designation, photo, bio, phone, email }: CommitteeCardProps) {
  const isHighExecutive = ['Chairman', 'Secretary', 'Treasurer'].includes(designation);

  return (
    <div
      className={`group rounded-3xl p-6 text-center transition-all duration-300 relative overflow-hidden flex flex-col items-center h-full ${
        isHighExecutive
          ? 'bg-gradient-to-b from-[#29140E] to-[#1E0E0A] border-2 border-[#D4AF37] shadow-xl hover:shadow-2xl hover:scale-[1.02]'
          : 'bg-[#29140E] border border-[#3D1E16] hover:border-[#D4AF37]/50 shadow-md hover:shadow-lg'
      }`}
    >
      {/* Devotional Gold Corner Accent */}
      {isHighExecutive && (
        <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-[#D4AF37]/30 to-transparent rounded-bl-full pointer-events-none" />
      )}

      {/* Profile Photo */}
      <div className="relative mb-4">
        <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full p-1 bg-gradient-to-tr from-[#E65100] via-[#D4AF37] to-[#800020] shadow-lg group-hover:scale-105 transition-transform duration-300">
          <img
            src={photo}
            alt={name}
            className="w-full h-full object-cover rounded-full bg-[#130906]"
            loading="lazy"
          />
        </div>
        {isHighExecutive && (
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-[#D4AF37] text-[#130906] p-1.5 rounded-full shadow">
            <Award className="w-4 h-4" />
          </div>
        )}
      </div>

      {/* Designation Badge */}
      <span
        className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2 inline-block ${
          isHighExecutive
            ? 'bg-[#D4AF37] text-[#130906] shadow-sm'
            : 'bg-[#1E0E0A] text-[#FFD700] border border-[#D4AF37]/30'
        }`}
      >
        {designation}
      </span>

      {/* Member Name */}
      <h3 className="font-serif text-lg font-bold text-[#FFFDD0] group-hover:text-[#FFD700] transition-colors mb-2">
        {name}
      </h3>

      {/* Bio */}
      {bio && <p className="text-xs text-[#FFFDD0]/70 leading-relaxed mb-4 line-clamp-3">{bio}</p>}

      {/* Contact Details */}
      <div className="mt-auto pt-4 border-t border-[#3D1E16] w-full space-y-1.5 text-xs text-[#FFFDD0]/80">
        {phone && (
          <a
            href={`tel:${phone}`}
            className="flex items-center justify-center gap-1.5 hover:text-[#FFD700] transition-colors"
          >
            <Phone className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>{phone}</span>
          </a>
        )}
        {email && (
          <a
            href={`mailto:${email}`}
            className="flex items-center justify-center gap-1.5 hover:text-[#FFD700] transition-colors truncate max-w-full"
          >
            <Mail className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
            <span className="truncate">{email}</span>
          </a>
        )}
      </div>
    </div>
  );
}
