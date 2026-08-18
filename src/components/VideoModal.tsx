'use client';

import React from 'react';
import { X, User, Calendar } from 'lucide-react';

export interface VideoModalItem {
  _id: string;
  url: string;
  thumbnail?: string;
  caption?: string;
  uploaderName?: string;
  createdAt?: string;
  eventTitle?: string;
}

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  video: VideoModalItem | null;
}

export function VideoModal({ isOpen, onClose, video }: VideoModalProps) {
  if (!isOpen || !video) return null;

  const isYouTube = video.url.includes('youtube.com') || video.url.includes('youtu.be');
  let youtubeEmbedUrl = '';

  if (isYouTube) {
    let videoId = '';
    if (video.url.includes('youtu.be')) {
      videoId = video.url.split('/').pop()?.split('?')[0] || '';
    } else if (video.url.includes('youtube.com')) {
      const urlParams = new URLSearchParams(video.url.split('?')[1]);
      videoId = urlParams.get('v') || '';
    }
    youtubeEmbedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[#130906]/95 backdrop-blur-md flex flex-col items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-[#29140E] border border-[#D4AF37]/40 rounded-3xl overflow-hidden shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 px-6 border-b border-[#3D1E16] bg-[#1E0E0A]">
          <div>
            <span className="text-xs font-semibold text-[#D4AF37] uppercase tracking-widest">
              {video.eventTitle || 'Devotional Video'}
            </span>
            <h3 className="text-base font-bold text-[#FFFDD0] truncate max-w-md">
              {video.caption || 'Video Memory'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-[#E65100] text-white transition-colors"
            aria-label="Close modal"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Player Area */}
        <div className="relative aspect-video w-full bg-black flex items-center justify-center">
          {isYouTube ? (
            <iframe
              src={youtubeEmbedUrl}
              title={video.caption || 'Devotional Video'}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <video
              src={video.url}
              controls
              autoPlay
              poster={video.thumbnail}
              className="w-full h-full object-contain"
            >
              Your browser does not support the video tag.
            </video>
          )}
        </div>

        {/* Footer info */}
        <div className="p-4 px-6 bg-[#130906] flex flex-wrap items-center justify-between gap-4 text-xs text-[#D4AF37]">
          <span className="flex items-center gap-1.5 font-medium">
            <User className="w-4 h-4 text-[#D4AF37]" /> Uploaded by: {video.uploaderName || 'Devotee'}
          </span>
          {video.createdAt && (
            <span className="flex items-center gap-1.5 text-[#FFFDD0]/60">
              <Calendar className="w-4 h-4 text-[#D4AF37]" /> {new Date(video.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
