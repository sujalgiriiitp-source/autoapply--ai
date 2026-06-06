'use client';

import { useState, useEffect, FormEvent } from 'react';
import DashboardShell from '@/components/DashboardShell';
import { profileApi } from '@/lib/api';
import { useAppStore } from '@/lib/store';
import { t } from '@/lib/i18n';

interface EducationEntry {
  id: string;
  level: string;
  boardUniversity?: string;
  institutionName?: string;
  yearOfPassing?: number;
  percentage?: number;
  marksObtained?: number;
  totalMarks?: number;
  rollNumber?: string;
  subjects?: string;
  isCurrent?: boolean;
}

export default function ProfilePage() {
  const { language } = useAppStore();
  const [activeTab, setActiveTab] = useState<'personal' | 'address' | 'education' | 'family'>('personal');
  
  // Loading & success states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Profile fields state
  const [profile, setProfile] = useState<Record<string, any>>({
    fullName: '',
    fullNameHindi: '',
    dob: '',
    gender: 'male',
    category: 'GENERAL',
    religion: '',
    fatherName: '',
    motherName: '',
    guardianName: '',
    fatherOccupation: '',
    annualIncome: 0,
    aadhaarLast4: '',
    addressLine1: '',
    addressLine2: '',
    villageTown: '',
    district: '',
    state: '',
    pincode: '',
    domicileState: '',
  });

  // Education list state
  const [educationList, setEducationList] = useState<EducationEntry[]>([]);
  const [showEduModal, setShowEduModal] = useState(false);
  const [editingEdu, setEditingEdu] = useState<EducationEntry | null>(null);
  
  // Education form state
  const [eduForm, setEduForm] = useState<Partial<EducationEntry>>({
    level: '10th',
    boardUniversity: '',
    institutionName: '',
    yearOfPassing: new Date().getFullYear(),
    percentage: 0,
    marksObtained: 0,
    totalMarks: 100,
    rollNumber: '',
    subjects: '',
    isCurrent: false,
  });

  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    try {
      setLoading(true);
      const [profileRes, educationRes] = await Promise.all([
        profileApi.get(),
        profileApi.getEducation(),
      ]);

      if (profileRes.data.success && profileRes.data.data) {
        const rawProfile = profileRes.data.data;
        // Format date of birth to YYYY-MM-DD for input element
        if (rawProfile.dob) {
          rawProfile.dob = new Date(rawProfile.dob).toISOString().split('T')[0];
        }
        setProfile((prev) => ({ ...prev, ...rawProfile }));
      }

      if (educationRes.data.success && educationRes.data.data) {
        setEducationList(educationRes.data.data);
      }
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Failed to load profile data.' });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfile((prev) => ({
      ...prev,
      [name]: name === 'annualIncome' ? parseInt(value) || 0 : value,
    }));
  };

  const handleProfileSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      // Validate Aadhaar
      if (profile.aadhaarLast4 && !/^\d{4}$/.test(profile.aadhaarLast4)) {
        throw new Error('Aadhaar Last 4 digits must contain exactly 4 numbers.');
      }
      // Validate Pincode
      if (profile.pincode && !/^\d{6}$/.test(profile.pincode)) {
        throw new Error('Pincode must contain exactly 6 numbers.');
      }

      const res = await profileApi.update({
        fullName: profile.fullName || undefined,
        fullNameHindi: profile.fullNameHindi || undefined,
        dob: profile.dob || undefined,
        gender: profile.gender || undefined,
        category: profile.category || undefined,
        religion: profile.religion || undefined,
        fatherName: profile.fatherName || undefined,
        motherName: profile.motherName || undefined,
        guardianName: profile.guardianName || undefined,
        fatherOccupation: profile.fatherOccupation || undefined,
        annualIncome: profile.annualIncome || 0,
        aadhaarLast4: profile.aadhaarLast4 || undefined,
        addressLine1: profile.addressLine1 || undefined,
        addressLine2: profile.addressLine2 || undefined,
        villageTown: profile.villageTown || undefined,
        district: profile.district || undefined,
        state: profile.state || undefined,
        pincode: profile.pincode || undefined,
        domicileState: profile.domicileState || undefined,
      });

      if (res.data.success) {
        setMessage({ type: 'success', text: t('profile.saved', language) });
        // Auto-clear message
        setTimeout(() => setMessage(null), 3000);
      }
    } catch (err: any) {
      console.error(err);
      setMessage({ type: 'error', text: err.message || 'Failed to save changes.' });
    } finally {
      setSaving(false);
    }
  };

  // Education management functions
  const openAddEduModal = () => {
    setEditingEdu(null);
    setEduForm({
      level: '10th',
      boardUniversity: '',
      institutionName: '',
      yearOfPassing: new Date().getFullYear(),
      percentage: 0,
      marksObtained: 0,
      totalMarks: 100,
      rollNumber: '',
      subjects: '',
      isCurrent: false,
    });
    setShowEduModal(true);
  };

  const openEditEduModal = (edu: EducationEntry) => {
    setEditingEdu(edu);
    setEduForm({ ...edu });
    setShowEduModal(true);
  };

  const handleEduFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setEduForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox'
        ? checked
        : name === 'yearOfPassing' || name === 'marksObtained' || name === 'totalMarks'
        ? parseInt(value) || 0
        : name === 'percentage'
        ? parseFloat(value) || 0
        : value,
    }));
  };

  const handleEduSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        level: eduForm.level,
        boardUniversity: eduForm.boardUniversity || undefined,
        institutionName: eduForm.institutionName || undefined,
        yearOfPassing: eduForm.yearOfPassing || undefined,
        percentage: eduForm.percentage || undefined,
        marksObtained: eduForm.marksObtained || undefined,
        totalMarks: eduForm.totalMarks || undefined,
        rollNumber: eduForm.rollNumber || undefined,
        subjects: eduForm.subjects || undefined,
        isCurrent: eduForm.isCurrent || false,
      };

      if (editingEdu) {
        await profileApi.updateEducation(editingEdu.id, payload);
      } else {
        await profileApi.addEducation(payload);
      }

      // Reload
      const educationRes = await profileApi.getEducation();
      if (educationRes.data.success) {
        setEducationList(educationRes.data.data);
      }
      setShowEduModal(false);
    } catch (err) {
      console.error(err);
      alert('Failed to save education entry.');
    }
  };

  const handleEduDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this educational record?')) return;
    try {
      await profileApi.deleteEducation(id);
      setEducationList((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to delete education entry.');
    }
  };

  const IndianStates = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
    'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
    'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
    'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
    'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
    'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'
  ];

  return (
    <DashboardShell>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">{t('profile.title', language)}</h1>
          <p className="text-gray-500">Keep your details complete to maximize form-fill accuracy</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-xl border border-gray-100 shadow-sm flex items-center gap-2.5">
          <span className="text-sm text-gray-500">Completion</span>
          <span className="text-primary font-bold text-lg">{profile.completionPercentage || 0}%</span>
        </div>
      </div>

      {message && (
        <div className={`p-4 rounded-xl mb-6 text-sm font-medium border animate-slide-up ${
          message.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'
        }`}>
          {message.text}
        </div>
      )}

      {/* Tabs list */}
      <div className="flex border-b border-gray-200 mb-8 overflow-x-auto scrollbar-none">
        {[
          { key: 'personal', label: t('profile.personal', language) },
          { key: 'address', label: t('profile.address', language) },
          { key: 'education', label: t('profile.education', language) },
          { key: 'family', label: t('profile.family', language) },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`py-3 px-6 text-sm font-medium border-b-2 whitespace-nowrap transition-all ${
              activeTab === tab.key
                ? 'border-primary text-primary font-semibold'
                : 'border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Profile Form Wrapper */}
      {activeTab !== 'education' ? (
        <form onSubmit={handleProfileSubmit} className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 shadow-sm">
          {/* PERSONAL TAB */}
          {activeTab === 'personal' && (
            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className="input-label">Full Name (English)</label>
                <input
                  type="text"
                  name="fullName"
                  value={profile.fullName || ''}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="Enter full name"
                  required
                />
              </div>

              <div>
                <label className="input-label">पूरा नाम (हिंदी में)</label>
                <input
                  type="text"
                  name="fullNameHindi"
                  value={profile.fullNameHindi || ''}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="अपना पूरा नाम हिंदी में लिखें"
                />
              </div>

              <div>
                <label className="input-label">Date of Birth</label>
                <input
                  type="date"
                  name="dob"
                  value={profile.dob || ''}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="input-label">Gender</label>
                <select
                  name="gender"
                  value={profile.gender || 'male'}
                  onChange={handleInputChange}
                  className="input-field"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="input-label">Social Category</label>
                <select
                  name="category"
                  value={profile.category || 'GENERAL'}
                  onChange={handleInputChange}
                  className="input-field"
                >
                  <option value="GENERAL">General</option>
                  <option value="OBC">OBC</option>
                  <option value="SC">SC</option>
                  <option value="ST">ST</option>
                  <option value="EWS">EWS</option>
                </select>
              </div>

              <div>
                <label className="input-label">Religion</label>
                <input
                  type="text"
                  name="religion"
                  value={profile.religion || ''}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="e.g. Hindu, Muslim, Sikh, Christian"
                />
              </div>

              <div>
                <label className="input-label">Aadhaar Card (Last 4 Digits)</label>
                <input
                  type="text"
                  name="aadhaarLast4"
                  maxLength={4}
                  value={profile.aadhaarLast4 || ''}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="e.g. 1234"
                />
                <span className="text-xs text-gray-400 mt-1 block">🔒 AutoApply never stores your full Aadhaar number</span>
              </div>
            </div>
          )}

          {/* ADDRESS TAB */}
          {activeTab === 'address' && (
            <div className="grid sm:grid-cols-2 gap-5">
              <div className="sm:col-span-2">
                <label className="input-label">Address Line 1</label>
                <input
                  type="text"
                  name="addressLine1"
                  value={profile.addressLine1 || ''}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="House No, Building, Street Address"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="input-label">Address Line 2</label>
                <input
                  type="text"
                  name="addressLine2"
                  value={profile.addressLine2 || ''}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="Area, Locality, Landmark"
                />
              </div>

              <div>
                <label className="input-label">Village / Town / City</label>
                <input
                  type="text"
                  name="villageTown"
                  value={profile.villageTown || ''}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="Enter village or city"
                />
              </div>

              <div>
                <label className="input-label">District</label>
                <input
                  type="text"
                  name="district"
                  value={profile.district || ''}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="Enter district"
                />
              </div>

              <div>
                <label className="input-label">State</label>
                <select
                  name="state"
                  value={profile.state || ''}
                  onChange={handleInputChange}
                  className="input-field"
                >
                  <option value="">Select State</option>
                  {IndianStates.map((state) => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="input-label">Pincode</label>
                <input
                  type="text"
                  name="pincode"
                  maxLength={6}
                  value={profile.pincode || ''}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="6 digit pincode"
                />
              </div>

              <div>
                <label className="input-label">Domicile State</label>
                <select
                  name="domicileState"
                  value={profile.domicileState || ''}
                  onChange={handleInputChange}
                  className="input-field"
                >
                  <option value="">Select Domicile State</option>
                  {IndianStates.map((state) => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* FAMILY TAB */}
          {activeTab === 'family' && (
            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className="input-label">Father&apos;s Name</label>
                <input
                  type="text"
                  name="fatherName"
                  value={profile.fatherName || ''}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="Father's full name"
                />
              </div>

              <div>
                <label className="input-label">Mother&apos;s Name</label>
                <input
                  type="text"
                  name="motherName"
                  value={profile.motherName || ''}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="Mother's full name"
                />
              </div>

              <div>
                <label className="input-label">Guardian&apos;s Name (Optional)</label>
                <input
                  type="text"
                  name="guardianName"
                  value={profile.guardianName || ''}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="Guardian's name"
                />
              </div>

              <div>
                <label className="input-label">Father&apos;s Occupation</label>
                <input
                  type="text"
                  name="fatherOccupation"
                  value={profile.fatherOccupation || ''}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="e.g. Farmer, Teacher, Business"
                />
              </div>

              <div>
                <label className="input-label">Annual Family Income (₹)</label>
                <input
                  type="number"
                  name="annualIncome"
                  value={profile.annualIncome || ''}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="e.g. 150000"
                />
              </div>
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-gray-100 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="btn-primary flex items-center justify-center min-w-[140px]"
            >
              {saving ? 'Saving...' : t('profile.save', language)}
            </button>
          </div>
        </form>
      ) : (
        /* EDUCATION TAB */
        <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-900 text-lg">Academic Records</h3>
            <button onClick={openAddEduModal} className="btn-primary py-2 px-4 text-sm font-semibold rounded-lg shadow-none">
              + Add Record
            </button>
          </div>

          {educationList.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-gray-100 rounded-xl">
              <span className="text-4xl mb-3 block">🎓</span>
              <p className="text-gray-500 font-medium mb-1">No educational records added</p>
              <p className="text-xs text-gray-400">Add entries like 10th, 12th, or UG to auto-fill criteria matching</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 text-xs font-semibold text-gray-400 uppercase">
                    <th className="pb-3 pr-4">Level</th>
                    <th className="pb-3 px-4">Board/University</th>
                    <th className="pb-3 px-4">Institution</th>
                    <th className="pb-3 px-4">Year</th>
                    <th className="pb-3 px-4">Marks %</th>
                    <th className="pb-3 pl-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-sm text-gray-700">
                  {educationList.map((edu) => (
                    <tr key={edu.id} className="hover:bg-gray-50/50">
                      <td className="py-4 pr-4 font-semibold text-gray-900">{edu.level}</td>
                      <td className="py-4 px-4">{edu.boardUniversity || '—'}</td>
                      <td className="py-4 px-4">{edu.institutionName || '—'}</td>
                      <td className="py-4 px-4">{edu.yearOfPassing || '—'}</td>
                      <td className="py-4 px-4">
                        {edu.percentage ? `${edu.percentage}%` : '—'}
                      </td>
                      <td className="py-4 pl-4 text-right whitespace-nowrap">
                        <button
                          onClick={() => openEditEduModal(edu)}
                          className="text-primary font-semibold hover:underline mr-4"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleEduDelete(edu.id)}
                          className="text-red-500 font-semibold hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* EDUCATION MODAL */}
      {showEduModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl max-w-md w-full p-6 animate-slide-up">
            <h3 className="text-lg font-bold text-gray-900 mb-5">
              {editingEdu ? 'Edit Educational Record' : 'Add Educational Record'}
            </h3>
            
            <form onSubmit={handleEduSubmit} className="space-y-4">
              <div>
                <label className="input-label">Education Level</label>
                <select
                  name="level"
                  value={eduForm.level || '10th'}
                  onChange={handleEduFormChange}
                  className="input-field"
                  required
                >
                  <option value="10th">10th (Secondary)</option>
                  <option value="12th">12th (Higher Secondary)</option>
                  <option value="UG">Undergraduate (UG)</option>
                  <option value="PG">Postgraduate (PG)</option>
                  <option value="Diploma">Diploma</option>
                  <option value="PhD">PhD</option>
                </select>
              </div>

              <div>
                <label className="input-label">Board / University</label>
                <input
                  type="text"
                  name="boardUniversity"
                  value={eduForm.boardUniversity || ''}
                  onChange={handleEduFormChange}
                  className="input-field"
                  placeholder="e.g. CBSE, State Board, Delhi University"
                  required
                />
              </div>

              <div>
                <label className="input-label">Institution / School Name</label>
                <input
                  type="text"
                  name="institutionName"
                  value={eduForm.institutionName || ''}
                  onChange={handleEduFormChange}
                  className="input-field"
                  placeholder="Enter name of school/college"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="input-label">Passing Year</label>
                  <input
                    type="number"
                    name="yearOfPassing"
                    value={eduForm.yearOfPassing || ''}
                    onChange={handleEduFormChange}
                    min={1990}
                    max={2030}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="input-label">Percentage (%)</label>
                  <input
                    type="number"
                    name="percentage"
                    step="0.01"
                    value={eduForm.percentage || ''}
                    onChange={handleEduFormChange}
                    min={0}
                    max={100}
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="input-label">Marks Obtained</label>
                  <input
                    type="number"
                    name="marksObtained"
                    value={eduForm.marksObtained || ''}
                    onChange={handleEduFormChange}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="input-label">Total Marks</label>
                  <input
                    type="number"
                    name="totalMarks"
                    value={eduForm.totalMarks || ''}
                    onChange={handleEduFormChange}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="input-label">Roll Number</label>
                  <input
                    type="text"
                    name="rollNumber"
                    value={eduForm.rollNumber || ''}
                    onChange={handleEduFormChange}
                    className="input-field"
                    placeholder="Enter board roll number"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 py-2">
                <input
                  type="checkbox"
                  id="isCurrent"
                  name="isCurrent"
                  checked={eduForm.isCurrent || false}
                  onChange={handleEduFormChange}
                  className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                />
                <label htmlFor="isCurrent" className="text-sm font-medium text-gray-700">Currently studying here</label>
              </div>

              <div className="pt-4 flex gap-3 justify-end border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowEduModal(false)}
                  className="btn-secondary py-2 px-4 shadow-none"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary py-2 px-5 shadow-none"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
