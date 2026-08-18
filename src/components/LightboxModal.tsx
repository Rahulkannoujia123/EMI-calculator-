'use client';

import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Download, User, Calendar } from 'lucide-react';

export interface LightboxImage {
  _id: string;
  url: string;
  caption?: string;
  uploaderName?: string;
  createdAt?: string;
  eventTitle?: string;
}

interface LightboxModalProps {
  isOpen: boolean;
  onClose: () => void;
  images: LightboxImage[];
  currentIndex: number;
}

export function LightboxModal({ isOpen, onClose, images, currentIndex }: LightboxModalProps) {
  const [index, setIndex] = useState(currentIndex);

  useEffect(() => {
    setIndex(currentIndex);
  }, [currentIndex]);

  if (!isOpen || !images || images.length === 0) return null;

  const current = images[index] || images[0];

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#130906]/95 backdrop-blur-md flex flex-col items-center justify-between p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      {/* Top Header Bar */}
      <div className="w-full max-w-6xl flex items-center justify-between py-2 text-[#FFFDD0] border-b border-white/10 z-10" onClick={(e) => e.stopPropagation()}>
        <div>
          <span className="text-xs uppercase tracking-widest text-[#D4AF37] font-semibold">
            {current.eventTitle || 'Shreenath Bhakti Gallery'}
          </span>
          <p className="text-xs text-[#FFFDD0]/60">
            Image {index + 1} of {images.length}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href={current.url}
            download
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-full bg-white/10 hover:bg-[#D4AF37] hover:text-[#130906] transition-colors text-white"
            title="Download Image"
          >
            <Download className="w-5 h-5" />
          </a>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-[#E65100] transition-colors text-white"
            aria-label="Close"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Main Lightbox Content Area */}
      <div className="relative flex-grow w-full max-w-6xl flex items-center justify-center my-4 overflow-hidden" onClick={(e) => e.stopPropagation()}>
        {/* Navigation Arrows */}
        {images.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              className="absolute left-2 sm:left-4 z-20 p-3 rounded-full bg-[#130906]/80 text-[#FFD700] hover:bg-[#D4AF37] hover:text-[#130906] transition-all border border-[#D4AF37]/40 shadow-lg"
              aria-label="Previous"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={handleNext}
              className="absolute right-2 sm:right-4 z-20 p-3 rounded-full bg-[#130906]/80 text-[#FFD700] hover:bg-[#D4AF37] hover:text-[#130906] transition-all border border-[#D4AF37]/40 shadow-lg"
              aria-label="Next"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}

        {/* Display Image */}
        <img
          src={current.url}
          alt={current.caption || 'Devotional photo'}
          className="max-h-[75vh] max-w-full object-contain rounded-xl shadow-2xl border border-[#D4AF37]/30"
        />
      </div>

      {/* Bottom Info Bar */}
      <div className="w-full max-w-3xl bg-[#29140E] border border-[#3D1E16] rounded-2xl p-4 text-center space-y-2 shadow-xl z-10" onClick={(e) => e.stopPropagation()}>
        {current.caption && (
          <p className="font-serif text-base font-semibold text-[#FFFDD0]">{current.caption}</p>
        )}
        <div className="flex items-center justify-center gap-6 text-xs text-[#D4AF37]">
          <span className="flex items-center gap-1">
            <User className="w-3.5 h-3.5" /> Uploaded by: {current.uploaderName || 'Devotee'}
          </span>
          {current.createdAt && (
            <span className="flex items-center gap-1 text-[#FFFDD0]/60">
              <Calendar className="w-3.5 h-3.5" /> {new Date(current.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
