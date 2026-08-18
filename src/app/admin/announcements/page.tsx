'use client';

import React, { useState, useEffect } from 'react';
import {
  Megaphone,
  Plus,
  Edit3,
  Trash2,
  X,
  AlertTriangle,
  CheckCircle,
  XCircle,
} from 'lucide-react';

interface AnnouncementItem {
  _id: string;
  title: string;
  description: string;
  image?: string;
  priority: 'Normal' | 'Important' | 'Urgent';
  active: boolean;
  createdAt: string;
}

export default function AdminAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    image: '',
    priority: 'Normal' as 'Normal' | 'Important' | 'Urgent',
    active: true,
  });

  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/announcements');
      const data = await res.json();
      if (data.success) {
        setAnnouncements(data.data || []);
      }
    } catch (err) {
      console.error('Failed to load announcements', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handleOpenAddModal = () => {
    setEditingId(null);
    setFormData({
      title: '',
      description: '',
      image: '',
      priority: 'Normal',
      active: true,
    });
    setErrorMessage('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item: AnnouncementItem) => {
    setEditingId(item._id);
    setFormData({
      title: item.title,
      description: item.description,
      image: item.image || '',
      priority: item.priority,
      active: item.active,
    });
    setErrorMessage('');
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete announcement "${title}"?`)) return;

    try {
      const res = await fetch(`/api/announcements/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setAnnouncements(announcements.filter((a) => a._id !== id));
      } else {
        alert(data.error || 'Failed to delete announcement');
      }
    } catch (err) {
      console.error('Delete error', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.description) {
      setErrorMessage('Title and description are required.');
      return;
    }

    try {
      setIsSaving(true);
      setErrorMessage('');

      const url = editingId ? `/api/announcements/${editingId}` : '/api/announcements';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (data.success) {
        setIsModalOpen(false);
        fetchAnnouncements();
      } else {
        setErrorMessage(data.error || 'Failed to save announcement.');
      }
    } catch (err) {
      console.error('Save error', err);
      setErrorMessage('Server error while saving.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#1E0E0A] p-6 rounded-3xl border border-[#D4AF37]/30 shadow-xl">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#FFD700] flex items-center gap-2">
            <Megaphone className="w-6 h-6 text-[#E65100]" /> Announcement Management
          </h1>
          <p className="text-xs text-[#FFFDD0]/70 mt-1">Publish notices, circulars, and temple schedule updates.</p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="px-5 py-3 rounded-2xl bg-gradient-to-r from-[#E65100] to-[#F57C00] text-white font-bold text-xs flex items-center gap-2 shadow-lg hover:opacity-95 transition-all"
        >
          <Plus className="w-4 h-4" /> Create Announcement
        </button>
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-28 rounded-3xl bg-[#1E0E0A] animate-pulse" />
          ))}
        </div>
      ) : announcements.length > 0 ? (
        <div className="space-y-4">
          {announcements.map((item) => (
            <div
              key={item._id}
              className="bg-[#1E0E0A] rounded-3xl border border-[#3D1E16] p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl"
            >
              <div className="space-y-2 flex-grow">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                      item.priority === 'Urgent'
                        ? 'bg-red-950 text-red-300 border border-red-800'
                        : item.priority === 'Important'
                        ? 'bg-amber-950 text-amber-300 border border-amber-800'
                        : 'bg-blue-950 text-blue-300 border border-blue-800'
                    }`}
                  >
                    {item.priority}
                  </span>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                      item.active ? 'bg-emerald-950 text-emerald-300' : 'bg-gray-800 text-gray-400'
                    }`}
                  >
                    {item.active ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                    {item.active ? 'Active' : 'Inactive'}
                  </span>

                  <span className="text-[10px] text-[#FFFDD0]/50 ml-auto md:ml-0">
                    {new Date(item.createdAt).toLocaleDateString('en-IN')}
                  </span>
                </div>

                <h3 className="font-serif font-bold text-base text-[#FFD700]">{item.title}</h3>
                <p className="text-xs text-[#FFFDD0]/80 leading-relaxed max-w-3xl">{item.description}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-[#3D1E16] w-full md:w-auto justify-end">
                <button
                  onClick={() => handleOpenEditModal(item)}
                  className="p-2 rounded-xl bg-white/5 hover:bg-[#D4AF37] hover:text-[#130906] text-[#FFD700]"
                  title="Edit Announcement"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(item._id, item.title)}
                  className="p-2 rounded-xl bg-white/5 hover:bg-red-600 text-red-400 hover:text-white"
                  title="Delete Announcement"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-[#1E0E0A] rounded-3xl border border-[#3D1E16] text-[#FFFDD0]/70">
          No announcements created yet.
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#130906]/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#29140E] border-2 border-[#D4AF37] rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#3D1E16] pb-3">
              <h3 className="font-serif text-lg font-bold text-[#FFD700]">
                {editingId ? 'Edit Announcement' : 'Create Announcement'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-full text-[#FFFDD0]">
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-xl bg-red-950 border border-red-500 text-red-200 text-xs">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-[#FFD700]">Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Registration Open for Janmashtami Leela"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#130906] border border-[#3D1E16] text-[#FFFDD0] outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#FFD700]">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value as 'Normal' | 'Important' | 'Urgent' })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#130906] border border-[#3D1E16] text-[#FFFDD0] outline-none"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Important">Important</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#FFD700]">Status</label>
                  <select
                    value={formData.active ? 'true' : 'false'}
                    onChange={(e) => setFormData({ ...formData, active: e.target.value === 'true' })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#130906] border border-[#3D1E16] text-[#FFFDD0] outline-none"
                  >
                    <option value="true">Active (Published)</option>
                    <option value="false">Inactive (Draft)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#FFD700]">Optional Image URL</label>
                <input
                  type="url"
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#130906] border border-[#3D1E16] text-[#FFFDD0] outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#FFD700]">Description / Details *</label>
                <textarea
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Notice details..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#130906] border border-[#3D1E16] text-[#FFFDD0] outline-none"
                  required
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-[#FFFDD0] font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#E65100] to-[#F57C00] text-white font-bold"
                >
                  {isSaving ? 'Saving...' : editingId ? 'Update Notice' : 'Publish Notice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
