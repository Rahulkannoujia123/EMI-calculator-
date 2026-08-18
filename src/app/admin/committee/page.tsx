'use client';

import React, { useState, useEffect } from 'react';
import {
  Users,
  Plus,
  Edit3,
  Trash2,
  X,
  Phone,
  Mail,
  Award,
  ArrowUpDown,
} from 'lucide-react';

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

const DESIGNATIONS = [
  'Chairman',
  'Vice Chairman',
  'Secretary',
  'Joint Secretary',
  'Treasurer',
  'Committee Member',
];

export default function AdminCommitteePage() {
  const [members, setMembers] = useState<CommitteeMemberItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    designation: 'Committee Member',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    bio: '',
    phone: '',
    email: '',
    displayOrder: 1,
  });

  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/committee');
      const data = await res.json();
      if (data.success) {
        setMembers(data.data || []);
      }
    } catch (err) {
      console.error('Failed to load committee members', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const handleOpenAddModal = () => {
    setEditingId(null);
    setFormData({
      name: '',
      designation: 'Committee Member',
      photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
      bio: '',
      phone: '',
      email: '',
      displayOrder: members.length + 1,
    });
    setErrorMessage('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (member: CommitteeMemberItem) => {
    setEditingId(member._id);
    setFormData({
      name: member.name,
      designation: member.designation,
      photo: member.photo,
      bio: member.bio || '',
      phone: member.phone || '',
      email: member.email || '',
      displayOrder: member.displayOrder || 1,
    });
    setErrorMessage('');
    setIsModalOpen(true);
  };

  const handleDeleteMember = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to remove ${name} from the committee?`)) return;

    try {
      const res = await fetch(`/api/committee/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setMembers(members.filter((m) => m._id !== id));
      } else {
        alert(data.error || 'Failed to delete member');
      }
    } catch (err) {
      console.error('Delete error', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.designation || !formData.photo) {
      setErrorMessage('Name, designation, and photo URL are required.');
      return;
    }

    try {
      setIsSaving(true);
      setErrorMessage('');

      const url = editingId ? `/api/committee/${editingId}` : '/api/committee';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (data.success) {
        setIsModalOpen(false);
        fetchMembers();
      } else {
        setErrorMessage(data.error || 'Failed to save committee member.');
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
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#1E0E0A] p-6 rounded-3xl border border-[#D4AF37]/30 shadow-xl">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#FFD700] flex items-center gap-2">
            <Users className="w-6 h-6 text-[#E65100]" /> Committee Management
          </h1>
          <p className="text-xs text-[#FFFDD0]/70 mt-1">Add, edit, or reorder managing committee members & trustees.</p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="px-5 py-3 rounded-2xl bg-gradient-to-r from-[#E65100] to-[#F57C00] text-white font-bold text-xs flex items-center gap-2 shadow-lg hover:opacity-95 transition-all"
        >
          <Plus className="w-4 h-4" /> Add Committee Member
        </button>
      </div>

      {/* Grid of Members */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-64 rounded-3xl bg-[#1E0E0A] animate-pulse" />
          ))}
        </div>
      ) : members.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {members.map((member) => (
            <div
              key={member._id}
              className="bg-[#1E0E0A] rounded-3xl border border-[#3D1E16] p-6 space-y-4 shadow-xl flex flex-col justify-between"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={member.photo}
                    alt={member.name}
                    className="w-14 h-14 rounded-full object-cover border-2 border-[#D4AF37]"
                  />
                  <div>
                    <span className="px-2 py-0.5 rounded-full bg-[#D4AF37]/20 text-[#FFD700] text-[10px] font-bold border border-[#D4AF37]/30">
                      {member.designation}
                    </span>
                    <h3 className="font-serif font-bold text-base text-[#FFFDD0] mt-1">{member.name}</h3>
                  </div>
                </div>

                <div className="text-[10px] text-[#D4AF37] font-bold bg-[#130906] px-2 py-1 rounded-lg border border-[#3D1E16]">
                  Order: #{member.displayOrder}
                </div>
              </div>

              {member.bio && <p className="text-xs text-[#FFFDD0]/70 line-clamp-2">{member.bio}</p>}

              <div className="pt-3 border-t border-[#3D1E16] flex items-center justify-between text-xs">
                <div className="space-y-0.5 text-[11px] text-[#FFFDD0]/60">
                  {member.phone && <div>📞 {member.phone}</div>}
                  {member.email && <div className="truncate max-w-[150px]">✉️ {member.email}</div>}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenEditModal(member)}
                    className="p-2 rounded-xl bg-white/5 hover:bg-[#D4AF37] hover:text-[#130906] text-[#FFD700]"
                    title="Edit Member"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteMember(member._id, member.name)}
                    className="p-2 rounded-xl bg-white/5 hover:bg-red-600 text-red-400 hover:text-white"
                    title="Delete Member"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-[#1E0E0A] rounded-3xl border border-[#3D1E16] text-[#FFFDD0]/70">
          No committee members listed yet.
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#130906]/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#29140E] border-2 border-[#D4AF37] rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#3D1E16] pb-3">
              <h3 className="font-serif text-lg font-bold text-[#FFD700]">
                {editingId ? 'Edit Committee Member' : 'Add Committee Member'}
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
                <label className="font-bold text-[#FFD700]">Full Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Shri Kantilal Parikh"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#130906] border border-[#3D1E16] text-[#FFFDD0] outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#FFD700]">Designation *</label>
                  <select
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#130906] border border-[#3D1E16] text-[#FFFDD0] outline-none"
                  >
                    {DESIGNATIONS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#FFD700]">Display Order</label>
                  <input
                    type="number"
                    value={formData.displayOrder}
                    onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value, 10) || 1 })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#130906] border border-[#3D1E16] text-[#FFFDD0] outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#FFD700]">Profile Photo URL *</label>
                <input
                  type="url"
                  value={formData.photo}
                  onChange={(e) => setFormData({ ...formData, photo: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#130906] border border-[#3D1E16] text-[#FFFDD0] outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#FFD700]">Phone Number</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98250 00000"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#130906] border border-[#3D1E16] text-[#FFFDD0] outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#FFD700]">Email Address</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="member@shreenathbhakti.org"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#130906] border border-[#3D1E16] text-[#FFFDD0] outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#FFD700]">Bio / Short Introduction</label>
                <textarea
                  rows={3}
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Serving society for over 15 years..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#130906] border border-[#3D1E16] text-[#FFFDD0] outline-none"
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
                  {isSaving ? 'Saving...' : editingId ? 'Update Member' : 'Add Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
