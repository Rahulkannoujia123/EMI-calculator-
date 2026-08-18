'use client';

import React, { useState, useEffect } from 'react';
import { Users, Award, Sparkles } from 'lucide-react';
import { CommitteeCard, CommitteeCardProps } from '@/components/CommitteeCard';

export default function CommitteePage() {
  const [committee, setCommittee] = useState<CommitteeCardProps[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCommittee() {
      try {
        setLoading(true);
        const res = await fetch('/api/committee');
        const data = await res.json();
        if (data.success) {
          setCommittee(data.data || []);
        }
      } catch (err) {
        console.error('Failed to load committee members', err);
      } finally {
        setLoading(false);
      }
    }

    fetchCommittee();
  }, []);

  return (
    <div className="bg-[#FFFDD0] text-[#130906] min-h-screen pt-24 pb-20">
      {/* Page Header */}
      <div className="bg-[#130906] text-[#FFFDD0] py-14 px-4 text-center border-b border-[#D4AF37]/30">
        <div className="max-w-4xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#FFD700] flex items-center justify-center gap-1.5">
            <Award className="w-4 h-4" /> Society Governance
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-extrabold text-[#FFFDD0]">
            Managing Committee
          </h1>
          <p className="text-sm sm:text-base text-[#FFFDD0]/80 max-w-xl mx-auto font-light">
            Meet the office bearers and dedicated trustees who guide Shreenath Bhakti Society’s spiritual and social programs.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-80 rounded-3xl bg-[#29140E] animate-pulse" />
            ))}
          </div>
        ) : committee.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {committee.map((member) => (
              <CommitteeCard key={member._id} {...member} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-3xl border border-gray-200 text-gray-600">
            <Users className="w-12 h-12 text-[#D4AF37] mx-auto opacity-50 mb-2" />
            <p className="font-serif text-lg font-bold">No committee members listed yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
