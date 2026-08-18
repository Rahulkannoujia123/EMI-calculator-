'use client';

import React, { useState, useEffect } from 'react';
import { Mail, Trash2, CheckCircle, MailOpen, Calendar, Phone } from 'lucide-react';

interface ContactMessageItem {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'replied';
  createdAt: string;
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactMessageItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/contact');
      const data = await res.json();
      if (data.success) {
        setMessages(data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch messages', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'unread' ? 'read' : 'unread';
    try {
      const res = await fetch(`/api/contact/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setMessages(messages.map((m) => (m._id === id ? { ...m, status: newStatus } : m)));
      }
    } catch (err) {
      console.error('Failed to toggle status', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this message?')) return;
    try {
      const res = await fetch(`/api/contact/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setMessages(messages.filter((m) => m._id !== id));
      }
    } catch (err) {
      console.error('Failed to delete message', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#1E0E0A] p-6 rounded-3xl border border-[#D4AF37]/30 shadow-xl flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#FFD700] flex items-center gap-2">
            <Mail className="w-6 h-6 text-[#E65100]" /> Contact Messages
          </h1>
          <p className="text-xs text-[#FFFDD0]/70 mt-1">Review and manage inquiries sent from the public contact form.</p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-32 rounded-3xl bg-[#1E0E0A] animate-pulse" />
          ))}
        </div>
      ) : messages.length > 0 ? (
        <div className="space-y-4">
          {messages.map((item) => (
            <div
              key={item._id}
              className={`p-6 rounded-3xl bg-[#1E0E0A] border transition-all shadow-xl space-y-3 ${
                item.status === 'unread'
                  ? 'border-l-8 border-l-[#E65100] border-[#D4AF37]/40 bg-[#29140E]'
                  : 'border-[#3D1E16] opacity-80'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3D1E16] pb-3">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                      item.status === 'unread'
                        ? 'bg-[#E65100] text-white'
                        : 'bg-gray-800 text-gray-300'
                    }`}
                  >
                    {item.status}
                  </span>
                  <h3 className="font-serif font-bold text-base text-[#FFD700]">{item.subject}</h3>
                </div>

                <span className="text-xs text-[#FFFDD0]/50 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                  {new Date(item.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs text-[#FFFDD0]/80 font-medium">
                <span>👤 From: <strong className="text-[#FFFDD0]">{item.name}</strong></span>
                <span>✉️ {item.email}</span>
                {item.phone && <span>📞 {item.phone}</span>}
              </div>

              <p className="text-xs text-[#FFFDD0]/90 leading-relaxed bg-[#130906] p-4 rounded-2xl border border-[#3D1E16]">
                {item.message}
              </p>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => handleToggleStatus(item._id, item.status)}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-[#D4AF37] hover:text-[#130906] text-[#FFD700] text-xs font-semibold transition-colors flex items-center gap-1.5"
                >
                  {item.status === 'unread' ? <MailOpen className="w-3.5 h-3.5" /> : <Mail className="w-3.5 h-3.5" />}
                  {item.status === 'unread' ? 'Mark as Read' : 'Mark as Unread'}
                </button>

                <button
                  onClick={() => handleDelete(item._id)}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-red-600 text-red-400 hover:text-white text-xs font-semibold transition-colors flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-[#1E0E0A] rounded-3xl border border-[#3D1E16] text-[#FFFDD0]/70">
          No contact messages received yet.
        </div>
      )}
    </div>
  );
}
