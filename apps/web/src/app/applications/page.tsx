'use client';

import { useState, useEffect } from 'react';
import DashboardShell from '@/components/DashboardShell';
import { applicationApi } from '@/lib/api';
import { useAppStore } from '@/lib/store';
import { t } from '@/lib/i18n';

interface Application {
  id: string;
  scholarshipId?: string;
  formName: string;
  formUrl?: string;
  notes?: string;
  status: 'draft' | 'filled' | 'submitted' | 'approved' | 'rejected';
  createdAt: string;
  filledAt?: string;
  submittedAt?: string;
  scholarship?: {
    name: string;
    provider: string;
    amount: number;
  };
}

export default function ApplicationsPage() {
  const { language } = useAppStore();
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<string>('all');

  // Edit notes state
  const [editingApp, setEditingApp] = useState<Application | null>(null);
  const [noteText, setNoteText] = useState('');

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    try {
      setLoading(true);
      const res = await applicationApi.list();
      if (res.data.success) {
        setApps(res.data.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (appId: string, newStatus: any) => {
    try {
      const res = await applicationApi.update(appId, { status: newStatus });
      if (res.data.success) {
        // Update local state
        setApps((prev) =>
          prev.map((app) => (app.id === appId ? { ...app, status: newStatus } : app))
        );
      }
    } catch (err) {
      console.error(err);
      alert('Failed to update status.');
    }
  };

  const handleSaveNotes = async () => {
    if (!editingApp) return;
    try {
      const res = await applicationApi.update(editingApp.id, { notes: noteText });
      if (res.data.success) {
        setApps((prev) =>
          prev.map((app) => (app.id === editingApp.id ? { ...app, notes: noteText } : app))
        );
        setEditingApp(null);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to save notes.');
    }
  };

  const handleDelete = async (appId: string) => {
    if (!confirm('Are you sure you want to delete this application log?')) return;
    try {
      await applicationApi.delete(appId);
      setApps((prev) => prev.filter((app) => app.id !== appId));
    } catch (err) {
      console.error(err);
      alert('Failed to delete application.');
    }
  };

  // Filter client-side
  const filteredApps = apps.filter((app) => {
    if (activeFilter === 'all') return true;
    return app.status === activeFilter;
  });

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'draft': return 'badge bg-gray-100 text-gray-700';
      case 'filled': return 'badge bg-blue-100 text-blue-800';
      case 'submitted': return 'badge bg-amber-100 text-amber-800';
      case 'approved': return 'badge-success';
      case 'rejected': return 'badge-danger';
      default: return 'badge bg-gray-100 text-gray-700';
    }
  };

  return (
    <DashboardShell>
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">{t('dashboard.my_applications', language)}</h1>
        <p className="text-gray-500">Track current filling progress, dates, and verification status</p>
      </div>

      {/* TABS FILTER */}
      <div className="flex border-b border-gray-200 mb-8 overflow-x-auto scrollbar-none">
        {[
          { key: 'all', label: 'All' },
          { key: 'draft', label: 'Draft' },
          { key: 'filled', label: 'Filled' },
          { key: 'submitted', label: 'Submitted' },
          { key: 'approved', label: 'Approved' },
          { key: 'rejected', label: 'Rejected' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveFilter(tab.key)}
            className={`py-3 px-6 text-sm font-medium border-b-2 whitespace-nowrap transition-all uppercase ${
              activeFilter === tab.key
                ? 'border-primary text-primary font-semibold'
                : 'border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="shimmer h-[100px] rounded-2xl"></div>
          ))}
        </div>
      ) : filteredApps.length === 0 ? (
        <div className="text-center py-16 bg-white border border-gray-100 rounded-2xl shadow-sm">
          <span className="text-5xl mb-4 block">📋</span>
          <h3 className="text-lg font-bold text-gray-900 mb-1">No applications tracked</h3>
          <p className="text-gray-500 text-sm max-w-sm mx-auto">Applications are automatically created when you apply for scholarships, or you can track status updates here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredApps.map((app) => {
            const displayName = app.scholarship?.name || app.formName;
            const displayProvider = app.scholarship?.provider || 'External Website / Form';

            return (
              <div
                key={app.id}
                className="bg-white rounded-2xl border border-gray-100 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 hover:shadow-md transition-all"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">
                      {displayProvider}
                    </span>
                    <span className={getStatusClass(app.status)}>{app.status}</span>
                  </div>
                  
                  <h3 className="font-bold text-gray-900 text-base mb-1 truncate">{displayName}</h3>
                  <p className="text-xs text-gray-400">
                    Started: {new Date(app.createdAt).toLocaleDateString()} 
                    {app.submittedAt && ` • Submitted: ${new Date(app.submittedAt).toLocaleDateString()}`}
                  </p>

                  {app.notes && (
                    <p className="text-xs text-gray-500 italic mt-2.5 max-w-xl line-clamp-2">
                      📝 {app.notes}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0 pt-4 sm:pt-0 border-t sm:border-t-0 border-gray-50">
                  {/* Status Dropdown selector */}
                  <div>
                    <select
                      value={app.status}
                      onChange={(e) => handleStatusChange(app.id, e.target.value)}
                      className="bg-gray-50 border border-gray-200 text-xs font-semibold px-2.5 py-1.5 rounded-lg text-gray-700 outline-none focus:border-primary"
                    >
                      <option value="draft">Draft</option>
                      <option value="filled">Filled</option>
                      <option value="submitted">Submitted</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>

                  {/* Edit notes button */}
                  <button
                    onClick={() => {
                      setEditingApp(app);
                      setNoteText(app.notes || '');
                    }}
                    className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50"
                  >
                    Notes
                  </button>

                  {/* Delete button */}
                  <button
                    onClick={() => handleDelete(app.id)}
                    className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-all text-xs"
                    title="Delete Tracker"
                  >
                    ❌
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* EDIT NOTES MODAL */}
      {editingApp && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl max-w-md w-full p-6 animate-slide-up">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Application Notes</h3>
            <p className="text-xs text-gray-400 mb-4 truncate">
              {editingApp.scholarship?.name || editingApp.formName}
            </p>

            <div className="space-y-4">
              <textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Enter helper notes, application ID, registration numbers, or reference numbers here..."
                rows={4}
                className="input-field resize-none py-2 px-3 text-sm text-gray-900"
              />

              <div className="flex gap-3 justify-end pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setEditingApp(null)}
                  className="btn-secondary py-2 px-4 shadow-none"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveNotes}
                  className="btn-primary py-2 px-5 shadow-none"
                >
                  Save Notes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
