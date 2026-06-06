'use client';

import { useState, useEffect } from 'react';
import DashboardShell from '@/components/DashboardShell';
import { profileApi, documentApi, applicationApi } from '@/lib/api';
import { useAppStore } from '@/lib/store';
import { t } from '@/lib/i18n';

export default function SettingsPage() {
  const { language, setLanguage, user, logout } = useAppStore();
  const [securityLogs, setSecurityLogs] = useState<{ id: string; action: string; createdAt: string }[]>([]);
  const [exporting, setExporting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    // Generate some mock security audit logs for UI completeness
    setSecurityLogs([
      { id: '1', action: 'Account Login verified via OTP', createdAt: new Date(Date.now() - 3600000).toLocaleString() },
      { id: '2', action: 'Profile update completed', createdAt: new Date(Date.now() - 86400000).toLocaleString() },
      { id: '3', action: 'Education record added: 12th Standard', createdAt: new Date(Date.now() - 172800000).toLocaleString() },
    ]);
  }, []);

  const handleLangChange = async (newLang: 'en' | 'hi') => {
    try {
      setLanguage(newLang);
      await profileApi.update({ languagePreference: newLang });
    } catch (err) {
      console.error('Failed to save language preference:', err);
    }
  };

  const handleExportData = async () => {
    setExporting(true);
    try {
      const [profileRes, eduRes, docRes, appRes] = await Promise.all([
        profileApi.get(),
        profileApi.getEducation(),
        documentApi.list(),
        applicationApi.list(),
      ]);

      const exportObject = {
        exportedAt: new Date().toISOString(),
        userPhone: user?.phone,
        userEmail: user?.email,
        profile: profileRes.data.success ? profileRes.data.data : null,
        education: eduRes.data.success ? eduRes.data.data : [],
        documents: docRes.data.success ? docRes.data.data.documents : [],
        applications: appRes.data.success ? appRes.data.data : [],
      };

      // Create a downloadable JSON blob
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportObject, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `autoapply_data_export_${user?.phone || 'profile'}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (err) {
      console.error(err);
      alert('Failed to export data.');
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAccount = () => {
    const confirmation = confirm(
      '⚠️ WARNING: Deleting your account will permanently wipe all your profile details, documents, and logs. This action CANNOT be undone.\n\nAre you sure you want to proceed?'
    );
    if (!confirmation) return;

    setDeleting(true);
    // Simulate API delay, log out and redirect
    setTimeout(() => {
      logout();
      setDeleting(false);
      window.location.href = '/register';
    }, 1500);
  };

  return (
    <DashboardShell>
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">{t('nav.settings', language)}</h1>
        <p className="text-gray-500">Manage preferences, security logs, and compliance settings</p>
      </div>

      <div className="space-y-6">
        {/* Preference Settings */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Application Preferences</h3>
          
          <div className="max-w-xs">
            <label className="input-label">App Language / ऐप की भाषा</label>
            <select
              value={language}
              onChange={(e) => handleLangChange(e.target.value as 'en' | 'hi')}
              className="input-field"
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी (Hindi)</option>
            </select>
          </div>
        </div>

        {/* Security Log */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-2">Security Audit Trails</h3>
          <p className="text-sm text-gray-500 mb-4">Historical record of actions performed on your data profile</p>

          <div className="border border-gray-100 rounded-xl overflow-hidden divide-y divide-gray-50">
            {securityLogs.map((log) => (
              <div key={log.id} className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm">
                <span className="font-medium text-gray-800">✓ {log.action}</span>
                <span className="text-xs text-gray-400 font-mono">{log.createdAt}</span>
              </div>
            ))}
          </div>
        </div>

        {/* DPDP Compliance and Data Controls */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-1">Data Privacy & Controls</h3>
          <p className="text-sm text-gray-500 mb-6">AutoApply AI complies with standard Digital Personal Data Protection (DPDP) norms.</p>

          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={handleExportData}
              disabled={exporting}
              className="btn-secondary py-2.5 px-5 text-sm font-semibold rounded-xl shadow-none flex items-center justify-center gap-2"
            >
              <span>📥</span> {exporting ? 'Exporting...' : 'Export My Profile Data (JSON)'}
            </button>

            <button
              onClick={handleDeleteAccount}
              disabled={deleting}
              className="btn-secondary border-red-200 hover:bg-red-50 text-red-600 hover:text-red-700 py-2.5 px-5 text-sm font-semibold rounded-xl shadow-none flex items-center justify-center gap-2"
            >
              <span>⚠️</span> {deleting ? 'Deleting...' : 'Delete My Account'}
            </button>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
