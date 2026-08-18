'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Upload,
  Camera,
  Video,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  X,
  FileCheck,
  AlertCircle,
  FolderHeart,
} from 'lucide-react';

interface EventOption {
  _id: string;
  title: string;
  date: string;
}

function UploadContent() {
  const searchParams = useSearchParams();
  const initialEventId = searchParams.get('eventId') || '';

  const [events, setEvents] = useState<EventOption[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>(initialEventId);
  const [uploaderName, setUploaderName] = useState<string>('');
  const [uploaderPhone, setUploaderPhone] = useState<string>('');
  const [caption, setCaption] = useState<string>('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  // States
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [successInfo, setSuccessInfo] = useState<{ count: number; eventTitle: string } | null>(null);

  useEffect(() => {
    async function fetchEvents() {
      try {
        const res = await fetch('/api/events');
        const data = await res.json();
        if (data.success) {
          setEvents(data.data || []);
          if (!selectedEventId && data.data && data.data.length > 0) {
            setSelectedEventId(data.data[0]._id);
          }
        }
      } catch (err) {
        console.error('Failed to load events dropdown', err);
      }
    }

    fetchEvents();
  }, [selectedEventId]);

  const handleFileChange = (files: FileList | null) => {
    if (!files) return;
    const newFiles = Array.from(files);

    // Filter valid images and videos
    const valid = newFiles.filter(
      (f) =>
        f.type.startsWith('image/') ||
        f.type.startsWith('video/') ||
        f.name.match(/\.(jpg|jpeg|png|webp|mp4|webm|mov|mkv)$/i)
    );

    if (selectedFiles.length + valid.length > 10) {
      setErrorMessage('You can upload up to 10 files at a time.');
      setStatus('error');
      return;
    }

    setSelectedFiles((prev) => [...prev, ...valid]);
    setStatus('idle');
    setErrorMessage('');
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedEventId) {
      setErrorMessage('Please select a Program / Event.');
      setStatus('error');
      return;
    }

    if (selectedFiles.length === 0) {
      setErrorMessage('Please select at least one photo or video to upload.');
      setStatus('error');
      return;
    }

    try {
      setStatus('uploading');
      setUploadProgress(20);

      const formData = new FormData();
      formData.append('eventId', selectedEventId);
      formData.append('uploaderName', uploaderName || 'Anonymous Devotee');
      formData.append('uploaderPhone', uploaderPhone);
      formData.append('caption', caption);

      selectedFiles.forEach((file) => {
        formData.append('files', file);
      });

      setUploadProgress(50);

      // NO APPROVAL WORKFLOW: Direct publish to Cloudinary & MongoDB
      const res = await fetch('/api/media/upload', {
        method: 'POST',
        body: formData,
      });

      setUploadProgress(85);

      const data = await res.json();

      if (data.success) {
        setUploadProgress(100);
        setStatus('success');
        setSuccessInfo({
          count: data.count || selectedFiles.length,
          eventTitle: data.eventTitle || 'Selected Program',
        });
        setSelectedFiles([]);
        setCaption('');
      } else {
        setStatus('error');
        setErrorMessage(data.error || 'Failed to upload media. Please try again.');
      }
    } catch (err) {
      console.error('Upload failed', err);
      setStatus('error');
      setErrorMessage('Network error during upload. Please try again.');
    }
  };

  return (
    <div className="bg-[#FFFDD0] text-[#130906] min-h-screen pt-24 pb-20">
      {/* Header Banner */}
      <div className="bg-[#130906] text-[#FFFDD0] py-14 px-4 text-center border-b border-[#D4AF37]/30">
        <div className="max-w-4xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#FFD700] flex items-center justify-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#FFD700]" /> Instant Gallery Publishing
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-extrabold text-[#FFFDD0]">
            Share Program Memories
          </h1>
          <p className="text-sm sm:text-base text-[#FFFDD0]/80 max-w-xl mx-auto font-light">
            Upload your photos and videos from Shreenath Bhakti Society events. They will be published <span className="text-[#FFD700] font-semibold">immediately</span> into the event gallery!
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {status === 'success' && successInfo ? (
          /* SUCCESS STATE UI */
          <div className="bg-white p-8 sm:p-12 rounded-3xl border-2 border-[#D4AF37] shadow-2xl text-center space-y-6 animate-in zoom-in-95 duration-300">
            <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-lg">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#130906]">
                Your memories have been uploaded successfully ❤️
              </h2>
              <p className="text-sm text-gray-600">
                Uploaded <span className="font-bold text-[#E65100]">{successInfo.count} files</span> to{' '}
                <span className="font-bold text-[#130906]">{successInfo.eventTitle}</span>.
              </p>
            </div>

            <p className="text-xs text-gray-500 bg-[#FFFDD0] p-3 rounded-xl border border-[#D4AF37]/30">
              ✨ No approval waiting period! Your photos and videos are now live in the society gallery.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
              <Link
                href="/gallery"
                className="px-6 py-3 rounded-full bg-[#130906] text-[#FFD700] font-bold text-xs uppercase tracking-wider flex items-center gap-2 hover:bg-[#800020] transition-colors shadow-md"
              >
                <FolderHeart className="w-4 h-4" /> View Gallery
              </Link>
              <button
                onClick={() => setStatus('idle')}
                className="px-6 py-3 rounded-full bg-[#E65100] text-white font-bold text-xs uppercase tracking-wider hover:bg-[#F57C00] transition-colors shadow-md"
              >
                Upload More Memories
              </button>
            </div>
          </div>
        ) : (
          /* UPLOAD FORM */
          <form
            onSubmit={handleSubmit}
            className="bg-white p-6 sm:p-10 rounded-3xl border border-[#D4AF37]/40 shadow-xl space-y-6"
          >
            {status === 'error' && (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* 1. Select Event */}
            <div className="space-y-2">
              <label className="font-serif font-bold text-sm text-[#130906] flex items-center gap-1.5">
                <span>1. Select Program / Event *</span>
              </label>
              <select
                value={selectedEventId}
                onChange={(e) => setSelectedEventId(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-[#FFFDD0] text-[#130906] border border-[#D4AF37]/50 text-xs font-semibold outline-none focus:border-[#E65100]"
                required
              >
                <option value="" disabled>
                  -- Select Event --
                </option>
                {events.map((evt) => (
                  <option key={evt._id} value={evt._id}>
                    {evt.title} ({new Date(evt.date).toLocaleDateString('en-IN')})
                  </option>
                ))}
              </select>
            </div>

            {/* 2. Uploader Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="font-bold text-xs text-gray-700">Your Name (Optional)</label>
                <input
                  type="text"
                  value={uploaderName}
                  onChange={(e) => setUploaderName(e.target.value)}
                  placeholder="e.g. Ramesh Patel"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-xs outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-xs text-gray-700">Phone Number (Optional)</label>
                <input
                  type="tel"
                  value={uploaderPhone}
                  onChange={(e) => setUploaderPhone(e.target.value)}
                  placeholder="+91 98250 00000"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-xs outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            {/* 3. Optional Caption */}
            <div className="space-y-1.5">
              <label className="font-bold text-xs text-gray-700">Caption / Description (Optional)</label>
              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="e.g. Midnight Aarti during Janmashtami Mahotsav"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-xs outline-none focus:border-[#D4AF37]"
              />
            </div>

            {/* 4. Drag & Drop File Upload Area */}
            <div className="space-y-2">
              <label className="font-serif font-bold text-sm text-[#130906] flex items-center gap-1.5">
                <span>2. Select Photos & Videos *</span>
              </label>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleFileChange(e.dataTransfer.files);
                }}
                className={`border-2 border-dashed rounded-3xl p-8 text-center transition-all cursor-pointer flex flex-col items-center justify-center space-y-3 ${
                  isDragging
                    ? 'border-[#E65100] bg-[#E65100]/5 scale-[1.01]'
                    : 'border-[#D4AF37] bg-[#FFFDD0]/50 hover:bg-[#FFFDD0]'
                }`}
              >
                <div className="w-14 h-14 rounded-full bg-[#130906] text-[#FFD700] flex items-center justify-center shadow-lg">
                  <Upload className="w-7 h-7" />
                </div>

                <div className="space-y-1">
                  <p className="font-serif font-bold text-sm text-[#130906]">
                    Drag & Drop photos/videos here or <span className="text-[#E65100] underline">Browse</span>
                  </p>
                  <p className="text-[11px] text-gray-500">
                    Supports JPG, PNG, WEBP, MP4, WEBM (Max 10 files, up to 50MB each)
                  </p>
                </div>

                <input
                  type="file"
                  multiple
                  accept="image/*,video/*"
                  onChange={(e) => handleFileChange(e.target.files)}
                  className="hidden"
                  id="media-file-input"
                />
                <label
                  htmlFor="media-file-input"
                  className="px-5 py-2 rounded-full bg-[#130906] text-[#FFD700] text-xs font-bold cursor-pointer hover:bg-[#800020] transition-colors"
                >
                  Select From Camera / Gallery
                </label>
              </div>
            </div>

            {/* Selected File Previews */}
            {selectedFiles.length > 0 && (
              <div className="space-y-2 pt-2">
                <span className="text-xs font-bold text-gray-700">
                  Selected Files ({selectedFiles.length}/10):
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {selectedFiles.map((file, idx) => {
                    const isVid = file.type.startsWith('video/') || file.name.match(/\.(mp4|webm|mov)$/i);
                    return (
                      <div
                        key={idx}
                        className="relative p-2.5 rounded-xl bg-gray-100 border border-gray-300 flex items-center justify-between text-xs gap-2"
                      >
                        <div className="flex items-center gap-2 truncate">
                          {isVid ? <Video className="w-4 h-4 text-[#E65100] shrink-0" /> : <Camera className="w-4 h-4 text-[#D4AF37] shrink-0" />}
                          <span className="truncate text-[11px] font-medium">{file.name}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFile(idx)}
                          className="p-1 rounded-full text-red-600 hover:bg-red-100"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Progress Bar during upload */}
            {status === 'uploading' && (
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between text-xs font-bold text-[#E65100]">
                  <span>Uploading to Cloudinary & Database...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-gray-200 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#E65100] to-[#D4AF37] transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={status === 'uploading'}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#130906] via-[#800020] to-[#E65100] text-[#FFD700] font-extrabold text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl hover:opacity-95 transition-all"
            >
              <Upload className="w-5 h-5" />
              {status === 'uploading' ? 'Uploading & Publishing...' : 'Upload & Publish Instantly'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function UploadPage() {
  return (
    <Suspense fallback={<div className="bg-[#FFFDD0] min-h-screen pt-28 text-center font-serif text-[#130906]">Loading Upload Form...</div>}>
      <UploadContent />
    </Suspense>
  );
}
