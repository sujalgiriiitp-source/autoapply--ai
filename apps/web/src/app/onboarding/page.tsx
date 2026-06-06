'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { profileApi } from '@/lib/api';

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Puducherry', 'Chandigarh',
  'Andaman and Nicobar', 'Dadra and Nagar Haveli', 'Daman and Diu', 'Lakshadweep',
];

const STEPS = [
  { key: 'identity', title: "What's your name?", titleHi: 'आपका नाम क्या है?', emoji: '👤' },
  { key: 'address', title: 'Where do you live?', titleHi: 'आप कहां रहते हो?', emoji: '🏠' },
  { key: 'education', title: 'Tell us about your education', titleHi: 'अपनी पढ़ाई बताओ', emoji: '📚' },
  { key: 'family', title: 'Family background', titleHi: 'पारिवारिक जानकारी', emoji: '👨‍👩‍👦' },
  { key: 'documents', title: 'Upload your documents', titleHi: 'अपने डॉक्युमेंट अपलोड करो', emoji: '📄' },
  { key: 'complete', title: 'Profile complete! 🎉', titleHi: 'प्रोफाइल पूरी! 🎉', emoji: '🎉' },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({
    fullName: '', fullNameHindi: '', dob: '', gender: '', category: '', religion: '',
    addressLine1: '', addressLine2: '', villageTown: '', district: '', state: '', pincode: '', domicileState: '',
    fatherName: '', motherName: '', fatherOccupation: '', annualIncome: '',
    aadhaarLast4: '',
  });
  const [education, setEducation] = useState({
    level: '', boardUniversity: '', institutionName: '', yearOfPassing: '', percentage: '', subjects: '',
    isCurrent: false,
  });

  const updateField = (key: string, value: string) => {
    setProfile({ ...profile, [key]: value });
  };

  const saveStep = async () => {
    setSaving(true);
    try {
      const data: Record<string, unknown> = {};
      // Map fields based on current step
      if (step === 0) {
        if (profile.fullName) data.fullName = profile.fullName;
        if (profile.fullNameHindi) data.fullNameHindi = profile.fullNameHindi;
        if (profile.dob) data.dob = profile.dob;
        if (profile.gender) data.gender = profile.gender;
        if (profile.category) data.category = profile.category;
        if (profile.religion) data.religion = profile.religion;
      } else if (step === 1) {
        if (profile.addressLine1) data.addressLine1 = profile.addressLine1;
        if (profile.addressLine2) data.addressLine2 = profile.addressLine2;
        if (profile.villageTown) data.villageTown = profile.villageTown;
        if (profile.district) data.district = profile.district;
        if (profile.state) data.state = profile.state;
        if (profile.pincode) data.pincode = profile.pincode;
        if (profile.domicileState) data.domicileState = profile.domicileState;
      } else if (step === 3) {
        if (profile.fatherName) data.fatherName = profile.fatherName;
        if (profile.motherName) data.motherName = profile.motherName;
        if (profile.fatherOccupation) data.fatherOccupation = profile.fatherOccupation;
        if (profile.annualIncome) data.annualIncome = parseInt(profile.annualIncome);
        if (profile.aadhaarLast4) data.aadhaarLast4 = profile.aadhaarLast4;
      }

      if (Object.keys(data).length > 0) {
        await profileApi.update(data);
      }

      // Save education on step 2
      if (step === 2 && education.level) {
        await profileApi.addEducation({
          ...education,
          yearOfPassing: education.yearOfPassing ? parseInt(education.yearOfPassing) : undefined,
          percentage: education.percentage ? parseFloat(education.percentage) : undefined,
        });
      }
    } catch {
      // Continue even if save fails — user can edit later
    }
    setSaving(false);
  };

  const next = async () => {
    await saveStep();
    if (step < STEPS.length - 1) setStep(step + 1);
  };

  const prev = () => {
    if (step > 0) setStep(step - 1);
  };

  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      {/* Top bar with progress */}
      <div className="bg-white border-b border-gray-100 px-4 sm:px-8 py-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                <span className="text-white font-bold text-sm">A</span>
              </div>
              <span className="font-bold text-gray-900">AutoApply</span>
            </div>
            <span className="text-sm text-gray-500">Step {step + 1} of {STEPS.length}</span>
          </div>
          <div className="w-full h-2 bg-gray-100 rounded-full">
            <div className="h-full rounded-full gradient-primary progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-start justify-center py-8 px-4">
        <div className="w-full max-w-2xl animate-fade-in" key={step}>
          {/* Step header */}
          <div className="text-center mb-8">
            <span className="text-5xl mb-4 block">{STEPS[step].emoji}</span>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">{STEPS[step].title}</h1>
            <p className="text-gray-400 font-hindi">{STEPS[step].titleHi}</p>
          </div>

          {/* Step content */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 shadow-sm">
            {/* Step 1: Identity */}
            {step === 0 && (
              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="input-label">Full Name (English)</label>
                    <input className="input-field" placeholder="Rahul Kumar" value={profile.fullName} onChange={e => updateField('fullName', e.target.value)} />
                  </div>
                  <div>
                    <label className="input-label">Full Name (Hindi)</label>
                    <input className="input-field font-hindi" placeholder="राहुल कुमार" value={profile.fullNameHindi} onChange={e => updateField('fullNameHindi', e.target.value)} />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="input-label">Date of Birth</label>
                    <input type="date" className="input-field" value={profile.dob} onChange={e => updateField('dob', e.target.value)} />
                  </div>
                  <div>
                    <label className="input-label">Gender</label>
                    <select className="input-field" value={profile.gender} onChange={e => updateField('gender', e.target.value)}>
                      <option value="">Select</option>
                      <option value="male">Male / पुरुष</option>
                      <option value="female">Female / महिला</option>
                      <option value="other">Other / अन्य</option>
                    </select>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="input-label">Category / वर्ग</label>
                    <select className="input-field" value={profile.category} onChange={e => updateField('category', e.target.value)}>
                      <option value="">Select</option>
                      <option value="GENERAL">General</option>
                      <option value="SC">SC (Scheduled Caste)</option>
                      <option value="ST">ST (Scheduled Tribe)</option>
                      <option value="OBC">OBC (Other Backward Class)</option>
                      <option value="EWS">EWS (Economically Weaker)</option>
                    </select>
                  </div>
                  <div>
                    <label className="input-label">Religion / धर्म</label>
                    <input className="input-field" placeholder="Hindu, Muslim, etc." value={profile.religion} onChange={e => updateField('religion', e.target.value)} />
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Address */}
            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="input-label">Address Line 1</label>
                  <input className="input-field" placeholder="House/Flat No., Street" value={profile.addressLine1} onChange={e => updateField('addressLine1', e.target.value)} />
                </div>
                <div>
                  <label className="input-label">Address Line 2 (Locality)</label>
                  <input className="input-field" placeholder="Area, Landmark" value={profile.addressLine2} onChange={e => updateField('addressLine2', e.target.value)} />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="input-label">Village/Town/City</label>
                    <input className="input-field" placeholder="Lucknow" value={profile.villageTown} onChange={e => updateField('villageTown', e.target.value)} />
                  </div>
                  <div>
                    <label className="input-label">District / जिला</label>
                    <input className="input-field" placeholder="Lucknow" value={profile.district} onChange={e => updateField('district', e.target.value)} />
                  </div>
                </div>
                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="input-label">State / राज्य</label>
                    <select className="input-field" value={profile.state} onChange={e => { updateField('state', e.target.value); if (!profile.domicileState) updateField('domicileState', e.target.value); }}>
                      <option value="">Select</option>
                      {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="input-label">PIN Code</label>
                    <input className="input-field" placeholder="226001" maxLength={6} value={profile.pincode} onChange={e => updateField('pincode', e.target.value.replace(/\D/g, ''))} />
                  </div>
                  <div>
                    <label className="input-label">Domicile State</label>
                    <select className="input-field" value={profile.domicileState} onChange={e => updateField('domicileState', e.target.value)}>
                      <option value="">Same as State</option>
                      {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Education */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="input-label">Education Level</label>
                    <select className="input-field" value={education.level} onChange={e => setEducation({ ...education, level: e.target.value })}>
                      <option value="">Select</option>
                      <option value="10th">10th (Matric)</option>
                      <option value="12th">12th (Intermediate)</option>
                      <option value="UG">Undergraduate (B.A./B.Sc./B.Tech etc.)</option>
                      <option value="PG">Postgraduate (M.A./M.Sc./M.Tech etc.)</option>
                      <option value="Diploma">Diploma</option>
                      <option value="PhD">PhD</option>
                    </select>
                  </div>
                  <div>
                    <label className="input-label">Board / University</label>
                    <input className="input-field" placeholder="CBSE, ICSE, State Board, University name" value={education.boardUniversity} onChange={e => setEducation({ ...education, boardUniversity: e.target.value })} />
                  </div>
                </div>
                <div>
                  <label className="input-label">Institution Name</label>
                  <input className="input-field" placeholder="School / College name" value={education.institutionName} onChange={e => setEducation({ ...education, institutionName: e.target.value })} />
                </div>
                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="input-label">Year of Passing</label>
                    <input type="number" className="input-field" placeholder="2024" value={education.yearOfPassing} onChange={e => setEducation({ ...education, yearOfPassing: e.target.value })} />
                  </div>
                  <div>
                    <label className="input-label">Percentage / CGPA</label>
                    <input type="number" step="0.01" className="input-field" placeholder="85.5" value={education.percentage} onChange={e => setEducation({ ...education, percentage: e.target.value })} />
                  </div>
                  <div>
                    <label className="input-label">Subjects / Stream</label>
                    <input className="input-field" placeholder="Science, Commerce..." value={education.subjects} onChange={e => setEducation({ ...education, subjects: e.target.value })} />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                  <input type="checkbox" checked={education.isCurrent} onChange={e => setEducation({ ...education, isCurrent: e.target.checked })} className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary" />
                  Currently studying here
                </label>
              </div>
            )}

            {/* Step 4: Family */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="input-label">Father&apos;s Name / पिता का नाम</label>
                    <input className="input-field" placeholder="Suresh Kumar" value={profile.fatherName} onChange={e => updateField('fatherName', e.target.value)} />
                  </div>
                  <div>
                    <label className="input-label">Mother&apos;s Name / माता का नाम</label>
                    <input className="input-field" placeholder="Sunita Devi" value={profile.motherName} onChange={e => updateField('motherName', e.target.value)} />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="input-label">Father&apos;s Occupation</label>
                    <input className="input-field" placeholder="Farmer, Teacher, etc." value={profile.fatherOccupation} onChange={e => updateField('fatherOccupation', e.target.value)} />
                  </div>
                  <div>
                    <label className="input-label">Annual Family Income (₹)</label>
                    <input type="number" className="input-field" placeholder="180000" value={profile.annualIncome} onChange={e => updateField('annualIncome', e.target.value)} />
                  </div>
                </div>
                <div>
                  <label className="input-label">Aadhaar Last 4 Digits</label>
                  <input className="input-field max-w-[200px]" placeholder="4567" maxLength={4} value={profile.aadhaarLast4} onChange={e => updateField('aadhaarLast4', e.target.value.replace(/\D/g, ''))} />
                  <p className="text-xs text-gray-400 mt-1">🔒 We never store your full Aadhaar number</p>
                </div>
              </div>
            )}

            {/* Step 5: Documents (simplified for now) */}
            {step === 4 && (
              <div className="text-center py-8">
                <p className="text-gray-600 mb-4">You can upload documents after completing your profile.</p>
                <p className="text-sm text-gray-400">Photo, Signature, Marksheets, Certificates — all managed in your Document Vault.</p>
                <div className="mt-6 flex justify-center">
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent-light text-accent text-sm font-medium">
                    📄 Go to Document Vault after setup
                  </div>
                </div>
              </div>
            )}

            {/* Step 6: Complete */}
            {step === 5 && (
              <div className="text-center py-8">
                <div className="text-6xl mb-4">🎉</div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">Your profile is ready!</h2>
                <p className="text-gray-500 mb-6">
                  Now install the Chrome Extension and start filling forms in one click.
                </p>
                <button
                  onClick={() => router.push('/dashboard')}
                  className="btn-primary text-lg py-3 px-8"
                >
                  Go to Dashboard →
                </button>
              </div>
            )}
          </div>

          {/* Navigation buttons */}
          {step < 5 && (
            <div className="flex items-center justify-between mt-6">
              <button
                onClick={prev}
                disabled={step === 0}
                className="text-sm font-medium text-gray-500 hover:text-gray-900 disabled:opacity-30 transition-colors"
              >
                ← Back
              </button>
              <div className="flex gap-3">
                {step < 4 && (
                  <button
                    onClick={() => setStep(step + 1)}
                    className="text-sm text-gray-400 hover:text-gray-600"
                  >
                    Skip for now
                  </button>
                )}
                <button
                  onClick={next}
                  disabled={saving}
                  className="btn-primary py-2.5 px-6 text-sm disabled:opacity-50"
                >
                  {saving ? 'Saving...' : step === 4 ? 'Finish Setup' : 'Next →'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
