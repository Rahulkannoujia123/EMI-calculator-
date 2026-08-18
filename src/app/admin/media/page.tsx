'use client';

import React, { useState, useEffect } from 'react';
import {
  Camera,
  Video,
  Trash2,
  Edit3,
  Search,
  Filter,
  CheckSquare,
  Square,
  X,
  ExternalLink,
} from 'lucide-react';
import { LightboxModal, LightboxImage } from '@/components/LightboxModal';
import { VideoModal, VideoModalItem } from '@/components/VideoModal';

interface MediaItem {
  _id: string;
  eventId?: string;
  eventTitle?: string;
  type: 'photo' | 'video';
  url: string;
  thumbnail?: string;
  caption?: string;
  uploaderName?: string;
  uploaderPhone?: string;
  createdAt: string;
}

export default function AdminMediaPage() {
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [activeTypeFilter, setActiveTypeFilter] = useState<'all' | 'photo' | 'video'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Bulk Selection
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Modals
  const [editingItem, setEditingItem] = useState<MediaItem | null>(null);
  const [editCaption, setEditCaption] = useState('');
  const [editUploaderName, setEditUploaderName] = useState('');

  // Lightbox & Video Player Modals
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [selectedVideo, setSelectedVideo] = useState<VideoModalItem | null>(null);

  const fetchMedia = async () => {
    try {
      setLoading(true);
      let url = `/api/media?type=${activeTypeFilter}`;
      if (searchQuery) {
        url += `&search=${encodeURIComponent(searchQuery)}`;
      }
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setMediaList(data.data || []);
      }
    } catch (err) {
      console.error('Failed to load media', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedia();
  }, [activeTypeFilter, searchQuery]);

  const toggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === mediaList.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(mediaList.map((m) => m._id));
    }
  };

  const handleDeleteSingle = async (id: string) => {
    if (!confirm('Are you sure you want to delete this media item permanently?')) return;
    try {
      const res = await fetch(`/api/media/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setMediaList(mediaList.filter((m) => m._id !== id));
        setSelectedIds(selectedIds.filter((item) => item !== id));
      } else {
        alert(data.error || 'Failed to delete');
      }
    } catch (err) {
      console.error('Delete error', err);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!confirm(`Are you sure you want to delete ${selectedIds.length} selected items permanently?`)) return;

    try {
      await Promise.all(
        selectedIds.map((id) => fetch(`/api/media/${id}`, { method: 'DELETE' }))
      );
      setMediaList(mediaList.filter((m) => !selectedIds.includes(m._id)));
      setSelectedIds([]);
    } catch (err) {
      console.error('Bulk delete error', err);
    }
  };

  const handleOpenEditModal = (item: MediaItem) => {
    setEditingItem(item);
    setEditCaption(item.caption || '');
    setEditUploaderName(item.uploaderName || '');
  };

  const handleSaveEdit = async () => {
    if (!editingItem) return;

    try {
      const res = await fetch(`/api/media/${editingItem._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caption: editCaption,
          uploaderName: editUploaderName,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setEditingItem(null);
        fetchMedia();
      } else {
        alert(data.error || 'Failed to update metadata');
      }
    } catch (err) {
      console.error('Update error', err);
    }
  };

  const photosOnly = mediaList.filter((m) => m.type === 'photo');

  return (
    <div className="space-y-6">
      {/* Title & Stats */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#1E0E0A] p-6 rounded-3xl border border-[#D4AF37]/30 shadow-xl">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#FFD700] flex items-center gap-2">
            <Camera className="w-6 h-6 text-[#E65100]" /> Photos & Videos Management
          </h1>
          <p className="text-xs text-[#FFFDD0]/70 mt-1">Manage, edit, or remove media items uploaded by devotees.</p>
        </div>

        {selectedIds.length > 0 && (
          <button
            onClick={handleBulkDelete}
            className="px-4 py-2.5 rounded-2xl bg-red-600 text-white font-bold text-xs flex items-center gap-2 hover:bg-red-700 transition-colors shadow-lg"
          >
            <Trash2 className="w-4 h-4" /> Delete Selected ({selectedIds.length})
          </button>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-[#1E0E0A] p-4 rounded-3xl border border-[#3D1E16] flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Type Filter */}
        <div className="flex bg-[#130906] p-1 rounded-full border border-[#3D1E16]">
          <button
            onClick={() => setActiveTypeFilter('all')}
            className={`px-4 py-2 rounded-full text-xs font-bold ${
              activeTypeFilter === 'all' ? 'bg-[#D4AF37] text-[#130906]' : 'text-[#FFFDD0]/70'
            }`}
          >
            All Media
          </button>
          <button
            onClick={() => setActiveTypeFilter('photo')}
            className={`px-4 py-2 rounded-full text-xs font-bold ${
              activeTypeFilter === 'photo' ? 'bg-[#D4AF37] text-[#130906]' : 'text-[#FFFDD0]/70'
            }`}
          >
            Photos Only
          </button>
          <button
            onClick={() => setActiveTypeFilter('video')}
            className={`px-4 py-2 rounded-full text-xs font-bold ${
              activeTypeFilter === 'video' ? 'bg-[#E65100] text-white' : 'text-[#FFFDD0]/70'
            }`}
          >
            Videos Only
          </button>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D4AF37]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search caption or uploader..."
            className="w-full pl-10 pr-4 py-2 rounded-full bg-[#130906] text-[#FFFDD0] border border-[#3D1E16] text-xs outline-none focus:border-[#D4AF37]"
          />
        </div>
      </div>

      {/* Select All Checkbox */}
      {mediaList.length > 0 && (
        <div className="flex items-center gap-2 px-2 text-xs text-[#FFFDD0]/80">
          <button onClick={toggleSelectAll} className="flex items-center gap-2 hover:text-[#FFD700]">
            {selectedIds.length === mediaList.length ? (
              <CheckSquare className="w-4 h-4 text-[#FFD700]" />
            ) : (
              <Square className="w-4 h-4 text-[#D4AF37]" />
            )}
            <span>Select All ({mediaList.length} items)</span>
          </button>
        </div>
      )}

      {/* Media Cards / Table */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-56 rounded-2xl bg-[#1E0E0A] animate-pulse" />
          ))}
        </div>
      ) : mediaList.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {mediaList.map((item) => {
            const isSelected = selectedIds.includes(item._id);
            return (
              <div
                key={item._id}
                className={`group bg-[#1E0E0A] rounded-2xl border transition-all overflow-hidden flex flex-col justify-between ${
                  isSelected ? 'border-[#FFD700] shadow-2xl' : 'border-[#3D1E16] hover:border-[#D4AF37]/50'
                }`}
              >
                {/* Media Image / Thumbnail */}
                <div className="relative h-48 overflow-hidden bg-black">
                  <img
                    src={item.type === 'video' ? item.thumbnail || item.url : item.url}
                    alt={item.caption || 'Media'}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />

                  {/* Select Checkbox Button */}
                  <button
                    onClick={() => toggleSelect(item._id)}
                    className="absolute top-3 left-3 p-1.5 rounded-lg bg-[#130906]/80 text-[#FFD700] hover:bg-[#D4AF37] hover:text-[#130906] transition-colors"
                  >
                    {isSelected ? <CheckSquare className="w-5 h-5 text-[#FFD700]" /> : <Square className="w-5 h-5" />}
                  </button>

                  {/* Media Type Badge */}
                  <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#130906]/80 text-xs font-bold text-[#FFD700] border border-[#D4AF37]/30">
                    {item.type === 'video' ? 'Video' : 'Photo'}
                  </div>
                </div>

                {/* Details */}
                <div className="p-4 space-y-2 text-xs text-[#FFFDD0]/80">
                  <div className="font-bold text-[#FFD700] truncate">
                    {item.eventTitle || 'General Program'}
                  </div>
                  <p className="line-clamp-2 text-[11px] text-[#FFFDD0]/70 font-light">
                    {item.caption || 'No caption provided'}
                  </p>
                  <div className="flex items-center justify-between text-[10px] text-[#D4AF37] pt-2 border-t border-[#3D1E16]">
                    <span>By: {item.uploaderName || 'Devotee'}</span>
                    <span>{new Date(item.createdAt).toLocaleDateString('en-IN')}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="p-3 bg-[#29140E] border-t border-[#3D1E16] flex items-center justify-between">
                  <button
                    onClick={() => {
                      if (item.type === 'photo') {
                        const idx = photosOnly.findIndex((p) => p._id === item._id);
                        setLightboxIndex(idx >= 0 ? idx : 0);
                        setLightboxOpen(true);
                      } else {
                        setSelectedVideo(item);
                      }
                    }}
                    className="text-xs text-[#FFD700] hover:underline flex items-center gap-1 font-semibold"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Preview
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEditModal(item)}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-[#D4AF37] hover:text-[#130906] text-[#FFD700]"
                      title="Edit Metadata"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteSingle(item._id)}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-red-600 text-red-400 hover:text-white"
                      title="Delete Media"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 bg-[#1E0E0A] rounded-3xl border border-[#3D1E16] text-[#FFFDD0]/70">
          No photos or videos found matching current search.
        </div>
      )}

      {/* Edit Metadata Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-[#130906]/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#29140E] border-2 border-[#D4AF37] rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#3D1E16] pb-3">
              <h3 className="font-serif font-bold text-base text-[#FFD700]">Edit Media Metadata</h3>
              <button onClick={() => setEditingItem(null)} className="p-1 rounded-full text-[#FFFDD0]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-[#FFD700]">Uploader Name</label>
                <input
                  type="text"
                  value={editUploaderName}
                  onChange={(e) => setEditUploaderName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#130906] border border-[#3D1E16] text-[#FFFDD0] outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#FFD700]">Caption</label>
                <textarea
                  rows={3}
                  value={editCaption}
                  onChange={(e) => setEditCaption(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#130906] border border-[#3D1E16] text-[#FFFDD0] outline-none"
                />
              </div>

              <div className="pt-3 flex justify-end gap-3">
                <button
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-[#FFFDD0] font-bold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveEdit}
                  className="px-5 py-2 rounded-xl bg-[#E65100] text-white font-bold"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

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
