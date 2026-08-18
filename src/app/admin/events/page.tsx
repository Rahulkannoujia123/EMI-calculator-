'use client';

import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Plus,
  Search,
  Edit3,
  Trash2,
  X,
  Clock,
  MapPin,
  Camera,
  Video,
  Sparkles,
} from 'lucide-react';

interface EventItem {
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

const CATEGORIES = [
  'Bhajan Sandhya',
  'Satsang',
  'Janmashtami',
  'Navratri',
  'Mahaprasad',
  'Cultural Program',
  'Social Service',
  'Religious Function',
  'Other',
];

export default function AdminEventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Religious Function',
    date: new Date().toISOString().split('T')[0],
    startTime: '18:00',
    endTime: '21:00',
    location: 'Shreenath Bhakti Temple Hall',
    coverImage: 'https://images.unsplash.com/photo-1609137144813-7d9921338f24?auto=format&fit=crop&w=1000&q=80',
  });

  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/events');
      const data = await res.json();
      if (data.success) {
        setEvents(data.data || []);
      }
    } catch (err) {
      console.error('Failed to load events', err);
    } fontFinally: {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleOpenAddModal = () => {
    setEditingId(null);
    setFormData({
      title: '',
      description: '',
      category: 'Religious Function',
      date: new Date().toISOString().split('T')[0],
      startTime: '18:00',
      endTime: '21:00',
      location: 'Shreenath Bhakti Temple Hall',
      coverImage: 'https://images.unsplash.com/photo-1609137144813-7d9921338f24?auto=format&fit=crop&w=1000&q=80',
    });
    setErrorMessage('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (evt: EventItem) => {
    setEditingId(evt._id);
    setFormData({
      title: evt.title,
      description: evt.description,
      category: evt.category,
      date: evt.date,
      startTime: evt.startTime,
      endTime: evt.endTime || '',
      location: evt.location,
      coverImage: evt.coverImage,
    });
    setErrorMessage('');
    setIsModalOpen(true);
  };

  const handleDeleteEvent = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"? Associated photos/videos will also be deleted.`)) {
      return;
    }

    try {
      const res = await fetch(`/api/events/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setEvents(events.filter((e) => e._id !== id));
      } else {
        alert(data.error || 'Failed to delete event');
      }
    } catch (err) {
      console.error('Delete error', err);
      alert('Server error during deletion');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.description || !formData.date || !formData.startTime || !formData.coverImage) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }

    try {
      setIsSaving(true);
      setErrorMessage('');

      const url = editingId ? `/api/events/${editingId}` : '/api/events';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (data.success) {
        setIsModalOpen(false);
        fetchEvents();
      } else {
        setErrorMessage(data.error || 'Failed to save event.');
      }
    } catch (err) {
      console.error('Save event error', err);
      setErrorMessage('Server error while saving event.');
    } finally {
      setIsSaving(false);
    }
  };

  const filteredEvents = events.filter((e) =>
    e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Title & CTA */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#1E0E0A] p-6 rounded-3xl border border-[#D4AF37]/30 shadow-xl">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#FFD700] flex items-center gap-2">
            <Calendar className="w-6 h-6 text-[#E65100]" /> Program Management
          </h1>
          <p className="text-xs text-[#FFFDD0]/70 mt-1">Create, update, or remove society programs & festivals.</p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="px-5 py-3 rounded-2xl bg-gradient-to-r from-[#E65100] to-[#F57C00] text-white font-bold text-xs flex items-center gap-2 shadow-lg hover:opacity-95 transition-all"
        >
          <Plus className="w-4 h-4" /> Add New Program
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D4AF37]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search programs by title or category..."
          className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#1E0E0A] text-[#FFFDD0] border border-[#3D1E16] focus:border-[#D4AF37] text-xs outline-none"
        />
      </div>

      {/* Events Table / Cards */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-24 rounded-2xl bg-[#1E0E0A] animate-pulse" />
          ))}
        </div>
      ) : filteredEvents.length > 0 ? (
        <div className="bg-[#1E0E0A] rounded-3xl border border-[#3D1E16] overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#FFFDD0]">
              <thead className="bg-[#29140E] text-[#FFD700] uppercase text-[10px] tracking-wider border-b border-[#3D1E16]">
                <tr>
                  <th className="p-4">Program Title</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Date & Time</th>
                  <th className="p-4">Location</th>
                  <th className="p-4">Media</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#3D1E16]">
                {filteredEvents.map((evt) => (
                  <tr key={evt._id} className="hover:bg-[#29140E]/60 transition-colors">
                    <td className="p-4 font-bold text-[#FFFDD0]">
                      <div className="flex items-center gap-3">
                        <img src={evt.coverImage} alt={evt.title} className="w-10 h-10 rounded-xl object-cover" />
                        <div>
                          <span>{evt.title}</span>
                          <span className="block text-[10px] text-[#FFFDD0]/50 font-mono">/events/{evt.slug}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-full bg-[#D4AF37]/20 text-[#FFD700] text-[10px] font-bold border border-[#D4AF37]/30">
                        {evt.category}
                      </span>
                    </td>
                    <td className="p-4 text-[#FFFDD0]/80">
                      <div>{new Date(evt.date).toLocaleDateString('en-IN')}</div>
                      <div className="text-[10px] text-[#FFFDD0]/50">{evt.startTime}</div>
                    </td>
                    <td className="p-4 text-[#FFFDD0]/80 max-w-xs truncate">{evt.location}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-[10px]">
                        <span className="flex items-center gap-1 text-[#FFD700]"><Camera className="w-3 h-3" /> {evt.photoCount || 0}</span>
                        <span className="flex items-center gap-1 text-[#E65100]"><Video className="w-3 h-3" /> {evt.videoCount || 0}</span>
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEditModal(evt)}
                          className="p-2 rounded-xl bg-white/5 hover:bg-[#D4AF37] hover:text-[#130906] transition-colors text-[#FFD700]"
                          title="Edit Event"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteEvent(evt._id, evt.title)}
                          className="p-2 rounded-xl bg-white/5 hover:bg-red-600 hover:text-white transition-colors text-red-400"
                          title="Delete Event"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 bg-[#1E0E0A] rounded-3xl border border-[#3D1E16] text-[#FFFDD0]/70">
          No programs found. Click "Add New Program" to create one!
        </div>
      )}

      {/* Add/Edit Event Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#130906]/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#29140E] border-2 border-[#D4AF37] rounded-3xl max-w-2xl w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#3D1E16] pb-3">
              <h3 className="font-serif text-lg font-bold text-[#FFD700]">
                {editingId ? 'Edit Program Details' : 'Create New Program'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-full text-[#FFFDD0] hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-xl bg-red-950 border border-red-500 text-red-200 text-xs">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-[#FFD700]">Program Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Janmashtami Grand Mahotsav 2026"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#130906] border border-[#3D1E16] text-[#FFFDD0] outline-none focus:border-[#D4AF37]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-[#FFD700]">Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#130906] border border-[#3D1E16] text-[#FFFDD0] outline-none focus:border-[#D4AF37]"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#FFD700]">Event Date *</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#130906] border border-[#3D1E16] text-[#FFFDD0] outline-none focus:border-[#D4AF37]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-[#FFD700]">Start Time *</label>
                  <input
                    type="text"
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    placeholder="e.g. 18:00"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#130906] border border-[#3D1E16] text-[#FFFDD0] outline-none focus:border-[#D4AF37]"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#FFD700]">End Time (Optional)</label>
                  <input
                    type="text"
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    placeholder="e.g. 21:00"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#130906] border border-[#3D1E16] text-[#FFFDD0] outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#FFD700]">Location *</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g. Main Temple Hall & Courtyard"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#130906] border border-[#3D1E16] text-[#FFFDD0] outline-none focus:border-[#D4AF37]"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#FFD700]">Cover Image URL *</label>
                <input
                  type="url"
                  value={formData.coverImage}
                  onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#130906] border border-[#3D1E16] text-[#FFFDD0] outline-none focus:border-[#D4AF37]"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#FFD700]">Description *</label>
                <textarea
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Program description and highlights..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#130906] border border-[#3D1E16] text-[#FFFDD0] outline-none focus:border-[#D4AF37]"
                  required
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-white/10 text-[#FFFDD0] font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#E65100] to-[#F57C00] text-white font-bold"
                >
                  {isSaving ? 'Saving...' : editingId ? 'Update Program' : 'Create Program'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
