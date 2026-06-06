'use client';

import { useState } from 'react';
import Link from 'next/link';
import { t, Language } from '@/lib/i18n';

// ---- Inline SVG Icons (no external dependency needed for landing) ----
const ShieldIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
);
const ZapIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
);
const FileTextIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
);
const DownloadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
);
const CheckCircleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
);
const LockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
);
const ArrowRightIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
);

export default function LandingPage() {
  const [lang, setLang] = useState<Language>('en');

  return (
    <div className="min-h-screen">
      {/* ===== NAVBAR ===== */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100">
        <div className="section-padding flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5" id="nav-logo">
            <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center">
              <span className="text-white font-black text-lg">A</span>
            </div>
            <span className="font-bold text-xl text-gray-900">
              Auto<span className="text-primary">Apply</span>
            </span>
          </Link>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* Language toggle */}
            <button
              id="lang-toggle"
              onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
              className="px-3 py-1.5 rounded-lg text-sm font-semibold border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              {lang === 'en' ? 'हिंदी' : 'EN'}
            </button>

            <Link
              href="/login"
              id="nav-login"
              className="text-sm font-semibold text-gray-700 hover:text-primary transition-colors hidden sm:block"
            >
              {t('nav.login', lang)}
            </Link>
            <Link
              href="/register"
              id="nav-register"
              className="btn-primary text-sm py-2 px-4"
            >
              {t('nav.register', lang)}
            </Link>
          </div>
        </div>
      </nav>

      {/* ===== HERO SECTION ===== */}
      <section className="pt-28 pb-16 sm:pt-36 sm:pb-24 gradient-mesh relative overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute -top-20 -right-20 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-float" />
        <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-accent/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '3s' }} />
        
        <div className="section-padding text-center relative z-10">
          {/* Pill badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-light text-primary font-semibold text-sm mb-6 animate-fade-in">
            <ZapIcon />
            <span>AI-Powered Form Intelligence</span>
          </div>

          {/* Main headline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-gray-900 leading-tight mb-6 animate-slide-up">
            {lang === 'hi' ? (
              <>
                <span className="font-hindi">एक प्रोफाइल।</span>{' '}
                <span className="text-primary font-hindi">कोई भी फॉर्म।</span>
                <br />
                <span className="font-hindi">एक क्लिक में।</span>
              </>
            ) : (
              <>
                One profile.{' '}
                <span className="text-primary">Any form.</span>
                <br />
                <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  One click.
                </span>
              </>
            )}
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            {t('hero.subtitle', lang)}
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <Link href="/register" id="hero-cta-signup" className="btn-primary text-lg py-4 px-8 rounded-2xl shadow-xl hover:shadow-2xl flex items-center gap-2">
              {t('hero.cta', lang)}
              <ArrowRightIcon />
            </Link>
            <button id="hero-cta-extension" className="btn-secondary text-lg py-4 px-8 rounded-2xl flex items-center gap-2">
              <DownloadIcon />
              {t('hero.cta_extension', lang)}
            </button>
          </div>

          {/* Trust signal */}
          <div className="flex items-center justify-center gap-2 text-gray-500 text-sm animate-fade-in" style={{ animationDelay: '0.4s' }}>
            <LockIcon />
            <span>{t('hero.trust', lang)}</span>
          </div>

          {/* Hero visual — Form fill demo mockup */}
          <div className="mt-12 max-w-4xl mx-auto animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-gray-200 bg-white">
              {/* Browser chrome */}
              <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 border-b border-gray-200">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                </div>
                <div className="flex-1 ml-3">
                  <div className="bg-white rounded-lg px-4 py-1.5 text-sm text-gray-400 border border-gray-200 max-w-md">
                    scholarships.gov.in/apply
                  </div>
                </div>
                {/* Extension icon */}
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg gradient-primary flex items-center justify-center">
                    <span className="text-white text-xs font-bold">A</span>
                  </div>
                </div>
              </div>
              
              {/* Form mockup */}
              <div className="p-6 sm:p-8">
                <div className="flex items-start gap-8">
                  {/* Form fields */}
                  <div className="flex-1 space-y-4">
                    <h3 className="font-semibold text-gray-800 text-lg mb-4">NSP Scholarship Application Form</h3>
                    
                    {/* Filled fields with green highlight */}
                    {[
                      { label: 'Full Name', value: 'Rahul Kumar', filled: true },
                      { label: "Father's Name", value: 'Suresh Kumar', filled: true },
                      { label: 'Date of Birth', value: '15/05/2003', filled: true },
                      { label: 'Category', value: 'OBC', filled: true },
                      { label: 'Annual Income', value: '₹1,80,000', filled: true },
                      { label: 'State', value: 'Uttar Pradesh', filled: true },
                    ].map((field, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <label className="text-sm text-gray-600 w-32 text-right shrink-0">{field.label}</label>
                        <div
                          className={`flex-1 px-3 py-2 rounded-lg text-sm border-2 transition-all duration-500 ${
                            field.filled
                              ? 'border-primary bg-primary-light/50 text-gray-900'
                              : 'border-gray-200 bg-white text-gray-400'
                          }`}
                          style={{ animationDelay: `${i * 0.15}s` }}
                        >
                          {field.value}
                        </div>
                        {field.filled && (
                          <span className="text-primary shrink-0">
                            <CheckCircleIcon />
                          </span>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* AutoApply side panel mockup */}
                  <div className="hidden lg:block w-56 shrink-0">
                    <div className="rounded-xl border-2 border-primary/20 bg-primary-light/30 p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-6 h-6 rounded-lg gradient-primary flex items-center justify-center">
                          <span className="text-white text-[10px] font-bold">A</span>
                        </div>
                        <span className="text-sm font-bold text-primary-dark">AutoApply AI</span>
                      </div>
                      <div className="text-xs text-gray-600 mb-3">
                        ✅ 6/6 fields matched
                      </div>
                      <div className="w-full h-2 bg-primary/20 rounded-full mb-4">
                        <div className="h-full bg-primary rounded-full" style={{ width: '100%' }} />
                      </div>
                      <button className="w-full py-2 rounded-lg gradient-primary text-white text-sm font-semibold">
                        ✨ Filled!
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="py-20 bg-white" id="how-it-works">
        <div className="section-padding">
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-gray-900 mb-4">
            {t('how.title', lang)}
          </h2>
          <p className="text-gray-500 text-center mb-14 max-w-lg mx-auto">
            {lang === 'en' ? 'Three simple steps to never fill a form manually again.' : 'तीन आसान कदम — फिर कभी मैन्युअली फॉर्म नहीं भरना पड़ेगा।'}
          </p>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                step: '01',
                icon: <FileTextIcon />,
                title: t('how.step1.title', lang),
                desc: t('how.step1.desc', lang),
                color: 'bg-primary-light text-primary',
              },
              {
                step: '02',
                icon: <DownloadIcon />,
                title: t('how.step2.title', lang),
                desc: t('how.step2.desc', lang),
                color: 'bg-accent-light text-accent',
              },
              {
                step: '03',
                icon: <ZapIcon />,
                title: t('how.step3.title', lang),
                desc: t('how.step3.desc', lang),
                color: 'bg-green-50 text-green-600',
              },
            ].map((item, i) => (
              <div
                key={i}
                className="relative p-8 rounded-2xl bg-white border border-gray-100 shadow-sm card-hover text-center group"
              >
                {/* Step number */}
                <span className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs font-bold px-3 py-1 rounded-full">
                  {item.step}
                </span>
                {/* Icon */}
                <div className={`w-14 h-14 rounded-2xl ${item.color} flex items-center justify-center mx-auto mb-5 group-hover:scale-110 transition-transform`}>
                  {item.icon}
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== STATS ===== */}
      <section className="py-16 gradient-primary">
        <div className="section-padding">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
            {[
              { number: '50+', label: lang === 'en' ? 'Scholarships' : 'स्कॉलरशिप' },
              { number: '30s', label: lang === 'en' ? 'Avg. Fill Time' : 'औसत भरने का समय' },
              { number: '20+', label: lang === 'en' ? 'Field Types' : 'फील्ड प्रकार' },
              { number: '100%', label: lang === 'en' ? 'Free to Start' : 'शुरू करना फ्री' },
            ].map((stat, i) => (
              <div key={i}>
                <div className="text-3xl sm:text-4xl font-black mb-1">{stat.number}</div>
                <div className="text-sm text-white/80">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FEATURES ===== */}
      <section className="py-20 bg-surface" id="features">
        <div className="section-padding">
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-gray-900 mb-14">
            {lang === 'en' ? 'Everything you need' : 'सब कुछ एक जगह'}
          </h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {[
              {
                emoji: '🔐',
                title: lang === 'en' ? 'Secure Profile Vault' : 'सुरक्षित प्रोफाइल वॉल्ट',
                desc: lang === 'en' ? 'Your data is encrypted with AES-256. Aadhaar is stored as last 4 digits only.' : 'आपका डेटा AES-256 से एन्क्रिप्टेड है। आधार सिर्फ अंतिम 4 अंक स्टोर होते हैं।',
              },
              {
                emoji: '🤖',
                title: lang === 'en' ? 'AI Form Detection' : 'AI फॉर्म पहचान',
                desc: lang === 'en' ? 'Chrome Extension detects any web form — NSP, state portals, job boards, college sites.' : 'Chrome Extension कोई भी वेब फॉर्म पहचान लेता है — NSP, राज्य पोर्टल, जॉब बोर्ड।',
              },
              {
                emoji: '🎯',
                title: lang === 'en' ? 'Smart Field Matching' : 'स्मार्ट फील्ड मैचिंग',
                desc: lang === 'en' ? 'Matches Hindi & English field labels with 95%+ accuracy. Works on React, Angular, static forms.' : 'हिंदी और अंग्रेजी लेबल 95%+ सटीकता से मैच करता है।',
              },
              {
                emoji: '📋',
                title: lang === 'en' ? 'Scholarship Finder' : 'स्कॉलरशिप खोजें',
                desc: lang === 'en' ? '50+ scholarships with eligibility checker. Get alerts before deadlines.' : '50+ स्कॉलरशिप और योग्यता जाँच। डेडलाइन से पहले अलर्ट।',
              },
              {
                emoji: '📄',
                title: lang === 'en' ? 'Document Manager' : 'डॉक्युमेंट मैनेजर',
                desc: lang === 'en' ? 'Upload, organize, auto-resize photos. All docs ready for any form.' : 'अपलोड करें, व्यवस्थित करें, फोटो ऑटो-रिसाइज़ करें।',
              },
              {
                emoji: '👁️',
                title: lang === 'en' ? 'Human Review First' : 'पहले रिव्यू करें',
                desc: lang === 'en' ? 'Always review before submit. We NEVER auto-submit your form.' : 'सबमिट से पहले हमेशा रिव्यू करें। हम कभी ऑटो-सबमिट नहीं करते।',
              },
            ].map((feature, i) => (
              <div
                key={i}
                className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm card-hover"
              >
                <span className="text-3xl mb-4 block">{feature.emoji}</span>
                <h3 className="font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA SECTION ===== */}
      <section className="py-20 bg-white">
        <div className="section-padding text-center">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              {lang === 'en' ? 'Ready to save hours?' : 'घंटे बचाने के लिए तैयार?'}
            </h2>
            <p className="text-gray-500 mb-8 text-lg">
              {lang === 'en'
                ? 'Join thousands of students who stopped filling the same form twice.'
                : 'उन हज़ारों छात्रों से जुड़ें जिन्होंने एक ही फॉर्म दो बार भरना बंद कर दिया।'}
            </p>
            <Link
              href="/register"
              id="cta-signup"
              className="btn-primary text-lg py-4 px-10 rounded-2xl shadow-xl hover:shadow-2xl inline-flex items-center gap-2"
            >
              {t('hero.cta', lang)}
              <ArrowRightIcon />
            </Link>
            <p className="mt-4 text-sm text-gray-400">
              {lang === 'en' ? 'Free forever. No credit card needed.' : 'हमेशा फ्री। क्रेडिट कार्ड की ज़रूरत नहीं।'}
            </p>
          </div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="py-10 bg-gray-900 text-gray-400">
        <div className="section-padding">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                <span className="text-white font-bold text-sm">A</span>
              </div>
              <span className="font-bold text-white">AutoApply AI</span>
            </div>
            <div className="flex items-center gap-1 text-sm">
              <ShieldIcon />
              <span>{lang === 'en' ? 'End-to-end encrypted · DPDP compliant' : 'एंड-टू-एंड एन्क्रिप्टेड · DPDP अनुपालन'}</span>
            </div>
            <p className="text-sm">© 2026 AutoApply AI. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
