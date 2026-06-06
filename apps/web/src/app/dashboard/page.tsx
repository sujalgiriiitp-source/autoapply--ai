'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import DashboardShell from '@/components/DashboardShell';
import { profileApi, scholarshipApi, applicationApi } from '@/lib/api';

interface ProfileData {
  fullName?: string;
  completionPercentage: number;
}

export default function DashboardPage() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [deadlineCount, setDeadlineCount] = useState(0);
  const [appCount, setAppCount] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [profileRes, scholarshipRes, appRes] = await Promise.allSettled([
        profileApi.get(),
        scholarshipApi.list({ limit: '100' }),
        applicationApi.list(),
      ]);

      if (profileRes.status === 'fulfilled') {
        setProfile(profileRes.value.data.data);
      }
      if (scholarshipRes.status === 'fulfilled') {
        // Count scholarships with deadline this week
        const now = new Date();
        const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        const count = (scholarshipRes.value.data.data || []).filter((s: { deadline?: string }) => {
          if (!s.deadline) return false;
          const d = new Date(s.deadline);
          return d >= now && d <= weekFromNow;
        }).length;
        setDeadlineCount(count);
      }
      if (appRes.status === 'fulfilled') {
        setAppCount(appRes.value.data.pagination?.total || 0);
      }
    } catch {
      // Silently handle — dashboard still works with defaults
    }
  };

  return (
    <DashboardShell>
      {/* Greeting */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">
          Namaste, {profile?.fullName?.split(' ')[0] || 'Student'} 👋
        </h1>
        <p className="text-gray-500">Here&apos;s your AutoApply dashboard</p>
      </div>

      {/* Profile Completion */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900">Profile Completion</h3>
          <span className="text-primary font-bold text-lg">{profile?.completionPercentage || 0}%</span>
        </div>
        <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full gradient-primary progress-fill"
            style={{ width: `${profile?.completionPercentage || 0}%` }}
          />
        </div>
        {(profile?.completionPercentage || 0) < 100 && (
          <Link href="/profile" className="text-sm text-primary font-medium mt-3 inline-block hover:underline">
            Complete your profile →
          </Link>
        )}
      </div>

      {/* Alert banner */}
      {deadlineCount > 0 && (
        <div className="bg-warning-light border border-amber-200 rounded-2xl p-4 mb-6 flex items-center gap-3 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <span className="text-2xl">📋</span>
          <div>
            <p className="font-semibold text-amber-900">
              {deadlineCount} scholarship{deadlineCount > 1 ? 's' : ''} — deadline this week!
            </p>
            <Link href="/scholarships" className="text-sm text-amber-700 hover:underline">
              View scholarships →
            </Link>
          </div>
        </div>
      )}

      {/* Quick Action Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {[
          {
            href: '/scholarships',
            emoji: '🔍',
            title: 'Scholarship Finder',
            desc: 'Find scholarships you\'re eligible for',
            color: 'bg-primary-light border-primary/20',
          },
          {
            href: '/applications',
            emoji: '📋',
            title: 'My Applications',
            desc: `${appCount} application${appCount !== 1 ? 's' : ''} tracked`,
            color: 'bg-accent-light border-accent/20',
          },
          {
            href: '/documents',
            emoji: '📄',
            title: 'Document Vault',
            desc: 'Manage your certificates & ID docs',
            color: 'bg-green-50 border-green-200',
          },
        ].map((card, i) => (
          <Link
            key={i}
            href={card.href}
            className={`p-5 rounded-2xl border ${card.color} card-hover block`}
          >
            <span className="text-3xl mb-3 block">{card.emoji}</span>
            <h3 className="font-bold text-gray-900 mb-1">{card.title}</h3>
            <p className="text-sm text-gray-500">{card.desc}</p>
          </Link>
        ))}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Forms Filled', value: appCount.toString(), icon: '📝' },
          { label: 'Documents', value: '—', icon: '📄' },
          { label: 'Eligible For', value: '—', icon: '🎯' },
          { label: 'Deadlines Soon', value: deadlineCount.toString(), icon: '⏰' },
        ].map((stat, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 text-center">
            <span className="text-2xl mb-1 block">{stat.icon}</span>
            <div className="text-xl font-bold text-gray-900">{stat.value}</div>
            <div className="text-xs text-gray-500">{stat.label}</div>
          </div>
        ))}
      </div>
    </DashboardShell>
  );
}
