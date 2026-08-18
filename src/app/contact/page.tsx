'use client';

import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, Sparkles, CheckCircle2 } from 'lucide-react';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });

  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      setErrorMessage('Please fill in all required fields.');
      setStatus('error');
      return;
    }

    try {
      setStatus('submitting');
      setErrorMessage('');
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (data.success) {
        setStatus('success');
        setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
      } else {
        setStatus('error');
        setErrorMessage(data.error || 'Failed to submit contact message.');
      }
    } catch (err) {
      console.error('Contact submission error', err);
      setStatus('error');
      setErrorMessage('A network error occurred. Please try again.');
    }
  };

  return (
    <div className="bg-[#FFFDD0] text-[#130906] min-h-screen pt-24 pb-20">
      {/* Header */}
      <div className="bg-[#130906] text-[#FFFDD0] py-14 px-4 text-center border-b border-[#D4AF37]/30">
        <div className="max-w-4xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#FFD700] flex items-center justify-center gap-1.5">
            <Sparkles className="w-4 h-4" /> Reach Out
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-extrabold text-[#FFFDD0]">
            Contact Society Office
          </h1>
          <p className="text-sm sm:text-base text-[#FFFDD0]/80 max-w-xl mx-auto font-light">
            Have questions regarding Satsang schedules, hall bookings, or Mahaprasad sponsorship? Send us a message!
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Info Side */}
          <div className="bg-[#130906] text-[#FFFDD0] p-8 rounded-3xl border border-[#D4AF37]/50 shadow-2xl space-y-8 h-fit">
            <div className="space-y-2 border-b border-white/10 pb-6">
              <h3 className="font-serif text-2xl font-bold text-[#FFD700]">Society Office</h3>
              <p className="text-xs text-[#FFFDD0]/70">We welcome all devotees and guests.</p>
            </div>

            <div className="space-y-6 text-xs sm:text-sm text-[#FFFDD0]/90">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-2xl bg-[#D4AF37]/20 text-[#FFD700] shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="font-bold text-[#FFD700]">Address</h5>
                  <p className="text-xs leading-relaxed text-[#FFFDD0]/80 mt-1">
                    Shreenath Bhakti Society Complex, Bhakti Dham Road, Sector 12, Gujarat, India
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 rounded-2xl bg-[#E65100]/20 text-[#E65100] shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="font-bold text-[#FFD700]">Phone Helpline</h5>
                  <p className="text-xs leading-relaxed text-[#FFFDD0]/80 mt-1">
                    +91 98250 12345 / +91 98250 23456
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 rounded-2xl bg-[#D4AF37]/20 text-[#FFD700] shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="font-bold text-[#FFD700]">Email Address</h5>
                  <p className="text-xs leading-relaxed text-[#FFFDD0]/80 mt-1">
                    contact@shreenathbhakti.org
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Form Side */}
          <div className="lg:col-span-2 bg-white p-8 sm:p-10 rounded-3xl border border-[#D4AF37]/40 shadow-xl space-y-6">
            <div className="space-y-1">
              <h3 className="font-serif text-2xl font-bold text-[#130906]">Send Us a Message</h3>
              <p className="text-xs text-gray-500">Fill out the form below and our committee will respond shortly.</p>
            </div>

            {status === 'success' ? (
              <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-6 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="font-serif font-bold text-lg text-emerald-900">Message Received!</h4>
                <p className="text-xs text-emerald-800">
                  Thank you for reaching out to Shreenath Bhakti Society. We will get back to you soon.
                </p>
                <button
                  onClick={() => setStatus('idle')}
                  className="px-6 py-2.5 rounded-full bg-emerald-600 text-white font-bold text-xs uppercase"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                {status === 'error' && (
                  <div className="p-3 rounded-xl bg-red-50 text-red-700 border border-red-200">
                    {errorMessage}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold text-gray-700">Full Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Your Name"
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#D4AF37] outline-none text-xs"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-gray-700">Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="name@example.com"
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#D4AF37] outline-none text-xs"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold text-gray-700">Phone Number (Optional)</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+91 98250 00000"
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#D4AF37] outline-none text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-gray-700">Subject *</label>
                    <input
                      type="text"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      placeholder="e.g. Mahaprasad Sponsoring / General Query"
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#D4AF37] outline-none text-xs"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-700">Message *</label>
                  <textarea
                    name="message"
                    rows={5}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Write your detailed message here..."
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#D4AF37] outline-none text-xs"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-[#130906] to-[#800020] text-[#FFD700] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:opacity-95 transition-all shadow-lg"
                >
                  <Send className="w-4 h-4" />
                  {status === 'submitting' ? 'Sending Message...' : 'Submit Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
