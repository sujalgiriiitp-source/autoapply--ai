'use client';

import { useState, useEffect } from 'react';
import DashboardShell from '@/components/DashboardShell';
import { scholarshipApi, applicationApi } from '@/lib/api';
import { useAppStore } from '@/lib/store';
import { t } from '@/lib/i18n';

interface Scholarship {
  id: string;
  name: string;
  provider: string;
  description: string;
  amount: number;
  deadline?: string;
  portalUrl?: string;
  maxIncome?: number;
  minPercentage?: number;
  categoryEligibility?: string;
  applicableStates?: string;
}

interface EligibilityResult {
  scholarshipId: string;
  scholarship: Scholarship;
  isEligible: boolean;
  reasons: string[];
  missingFields: string[];
}

export default function ScholarshipsPage() {
  const { language } = useAppStore();
  const [items, setItems] = useState<EligibilityResult[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [search, setSearch] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedProviderType, setSelectedProviderType] = useState(''); // Central, State, Private

  useEffect(() => {
    loadScholarships();
  }, []);

  const loadScholarships = async () => {
    try {
      setLoading(true);
      const res = await scholarshipApi.eligible();
      if (res.data.success) {
        setItems(res.data.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (item: EligibilityResult) => {
    const s = item.scholarship;
    try {
      // Create a draft application tracker
      await applicationApi.create({
        scholarshipId: s.id,
        formName: s.name,
        formUrl: s.portalUrl || 'http://localhost:3000',
        notes: `Started from AutoApply Scholarship Finder on ${new Date().toLocaleDateString()}`,
      });
    } catch (err) {
      console.error('Failed to log application draft:', err);
    }

    // Redirect to the portal
    if (s.portalUrl) {
      window.open(s.portalUrl, '_blank');
    } else {
      alert('Portal URL not specified for this scholarship.');
    }
  };

  // Filter items client side
  const filteredItems = items.filter((item) => {
    const s = item.scholarship;
    
    // Search query match
    const matchesSearch = 
      s.name.toLowerCase().includes(search.toLowerCase()) || 
      s.provider.toLowerCase().includes(search.toLowerCase()) ||
      s.description.toLowerCase().includes(search.toLowerCase());

    // State filter match
    let matchesState = true;
    if (selectedState) {
      const states = JSON.parse(s.applicableStates || '[]') as string[];
      matchesState = states.length === 0 || states.includes(selectedState);
    }

    // Category filter match
    let matchesCategory = true;
    if (selectedCategory) {
      const categories = JSON.parse(s.categoryEligibility || '[]') as string[];
      matchesCategory = categories.length === 0 || categories.includes(selectedCategory);
    }

    // Provider type filter match (infer from state/central name keywords or explicit rules)
    let matchesProviderType = true;
    if (selectedProviderType) {
      const providerLower = s.provider.toLowerCase();
      if (selectedProviderType === 'Central') {
        matchesProviderType = providerLower.includes('ministry') || providerLower.includes('national') || providerLower.includes('central') || providerLower.includes('inspire') || providerLower.includes('csss');
      } else if (selectedProviderType === 'Private') {
        matchesProviderType = providerLower.includes('tata') || providerLower.includes('reliance') || providerLower.includes('wipro') || providerLower.includes('hdfc') || providerLower.includes('google') || providerLower.includes('adobe') || providerLower.includes('infosys') || providerLower.includes('kotak');
      } else if (selectedProviderType === 'State') {
        matchesProviderType = !providerLower.includes('ministry') && !providerLower.includes('national') && !providerLower.includes('central') && !providerLower.includes('tata') && !providerLower.includes('reliance') && !providerLower.includes('wipro') && !providerLower.includes('hdfc') && !providerLower.includes('google') && !providerLower.includes('adobe') && !providerLower.includes('infosys') && !providerLower.includes('kotak');
      }
    }

    return matchesSearch && matchesState && matchesCategory && matchesProviderType;
  });

  const IndianStates = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
    'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
    'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
    'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
  ];

  return (
    <DashboardShell>
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">{t('scholarship.title', language)}</h1>
        <p className="text-gray-500">AutoApply matching checks eligibility criteria against your profile live</p>
      </div>

      {/* FILTER PANEL */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-8 shadow-sm grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Search */}
        <div className="sm:col-span-2 lg:col-span-1">
          <label className="input-label">Search</label>
          <div className="relative">
            <input
              type="text"
              placeholder={t('scholarship.filter.search', language)}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-10 py-2.5"
            />
            <span className="absolute left-3.5 top-3.5 text-gray-400">🔍</span>
          </div>
        </div>

        {/* State filter */}
        <div>
          <label className="input-label">Applicable State</label>
          <select
            value={selectedState}
            onChange={(e) => setSelectedState(e.target.value)}
            className="input-field py-2.5"
          >
            <option value="">All States</option>
            {IndianStates.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>

        {/* Category filter */}
        <div>
          <label className="input-label">Social Category</label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="input-field py-2.5"
          >
            <option value="">All Categories</option>
            <option value="GENERAL">General</option>
            <option value="OBC">OBC</option>
            <option value="SC">SC</option>
            <option value="ST">ST</option>
            <option value="EWS">EWS</option>
          </select>
        </div>

        {/* Type filter */}
        <div>
          <label className="input-label">Provider Type</label>
          <select
            value={selectedProviderType}
            onChange={(e) => setSelectedProviderType(e.target.value)}
            className="input-field py-2.5"
          >
            <option value="">All Providers</option>
            <option value="Central">Central Government</option>
            <option value="State">State Government</option>
            <option value="Private">Private Corporations</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="shimmer h-[120px] rounded-2xl"></div>
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-16 bg-white border border-gray-100 rounded-2xl shadow-sm">
          <span className="text-5xl mb-4 block">🎯</span>
          <h3 className="text-lg font-bold text-gray-900 mb-1">No scholarships found</h3>
          <p className="text-gray-500 text-sm max-w-sm mx-auto">Try clearing search text or broadening filter options to see more listings.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item) => {
            const s = item.scholarship;
            return (
              <div
                key={s.id}
                className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-6 hover:shadow-lg transition-all duration-300"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="px-2.5 py-1 bg-gray-100 rounded-md text-[10px] font-bold text-gray-600 uppercase tracking-wide">
                      {s.provider}
                    </span>
                    {item.isEligible ? (
                      <span className="badge-success">✓ Eligible</span>
                    ) : item.missingFields.length > 0 && item.reasons.length === 0 ? (
                      <span className="badge-warning">? Missing Profile Info</span>
                    ) : (
                      <span className="badge-danger">✗ Not Eligible</span>
                    )}
                  </div>
                  
                  <h3 className="font-bold text-lg text-gray-900 mb-1.5">{s.name}</h3>
                  <p className="text-sm text-gray-500 mb-3 leading-relaxed">{s.description}</p>
                  
                  {/* Eligibility mismatch details */}
                  {!item.isEligible && item.reasons.length > 0 && (
                    <div className="bg-red-50/50 border border-red-100/50 rounded-lg p-2.5 text-xs text-red-700 space-y-1">
                      <span className="font-semibold block">Ineligibility reasons:</span>
                      <ul className="list-disc pl-4 space-y-0.5">
                        {item.reasons.map((r, idx) => <li key={idx}>{r}</li>)}
                      </ul>
                    </div>
                  )}

                  {item.missingFields.length > 0 && item.reasons.length === 0 && (
                    <div className="bg-amber-50/50 border border-amber-100/50 rounded-lg p-2.5 text-xs text-amber-800 space-y-1">
                      <span className="font-semibold block">Complete these fields in your profile to verify eligibility:</span>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {item.missingFields.map((f, idx) => (
                          <span key={idx} className="bg-amber-100/50 px-2 py-0.5 rounded text-[10px] font-mono">
                            {f}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex md:flex-col items-start md:items-end justify-between md:justify-center border-t md:border-t-0 pt-4 md:pt-0 border-gray-50 shrink-0">
                  <div className="mb-3 text-left md:text-right">
                    <div className="text-xs text-gray-400">Award Amount</div>
                    <div className="text-xl font-black text-primary">₹{s.amount.toLocaleString()}</div>
                    {s.deadline && (
                      <div className="text-[10px] text-gray-500 mt-0.5">
                        Deadline: {new Date(s.deadline).toLocaleDateString()}
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => handleApply(item)}
                    className="btn-primary py-2 px-5 text-sm font-semibold rounded-xl shadow-none"
                  >
                    {t('scholarship.apply', language)}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}
