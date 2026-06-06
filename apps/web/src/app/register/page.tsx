'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ phone: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showOTP, setShowOTP] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpMessage, setOtpMessage] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { data } = await authApi.register(form);
      if (data.success) {
        setOtpMessage(data.data.message || 'OTP sent to your phone');
        setShowOTP(true);
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: { message?: string } } } };
      setError(error.response?.data?.error?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { data } = await authApi.verifyOTP({ phone: form.phone, otp });
      if (data.success) {
        localStorage.setItem('accessToken', data.data.accessToken);
        localStorage.setItem('refreshToken', data.data.refreshToken);
        router.push('/onboarding');
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: { message?: string } } } };
      setError(error.response?.data?.error?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-mesh flex items-center justify-center p-4">
      <div className="absolute top-10 left-10 w-40 h-40 bg-accent/10 rounded-full blur-3xl" />
      <div className="absolute bottom-10 right-10 w-60 h-60 bg-primary/10 rounded-full blur-3xl" />

      <div className="w-full max-w-md relative z-10 animate-slide-up">
        {/* Logo */}
        <Link href="/" className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
            <span className="text-white font-black text-xl">A</span>
          </div>
          <span className="font-bold text-2xl text-gray-900">
            Auto<span className="text-primary">Apply</span>
          </span>
        </Link>

        <div className="glass-card p-8">
          {!showOTP ? (
            <>
              <h1 className="text-2xl font-bold text-gray-900 mb-1" id="register-title">
                Create your account
              </h1>
              <p className="text-gray-500 mb-6">Start filling forms in one click</p>

              {error && (
                <div className="mb-4 p-3 rounded-xl bg-danger-light text-danger text-sm font-medium border border-red-200">
                  {error}
                </div>
              )}

              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="input-label" htmlFor="reg-phone">Phone Number</label>
                  <div className="flex items-center">
                    <span className="flex items-center px-3 py-3 rounded-l-xl border border-r-0 border-border bg-gray-50 text-sm text-gray-500">
                      🇮🇳 +91
                    </span>
                    <input
                      id="reg-phone"
                      type="tel"
                      className="input-field rounded-l-none"
                      placeholder="9876543210"
                      maxLength={10}
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="input-label" htmlFor="reg-email">Email (Optional)</label>
                  <input
                    id="reg-email"
                    type="email"
                    className="input-field"
                    placeholder="rahul@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>

                <div>
                  <label className="input-label" htmlFor="reg-password">Password</label>
                  <input
                    id="reg-password"
                    type="password"
                    className="input-field"
                    placeholder="Min 8 characters"
                    minLength={8}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                  />
                  {/* Password strength indicator */}
                  {form.password.length > 0 && (
                    <div className="mt-2 flex gap-1">
                      {[1, 2, 3, 4].map((level) => (
                        <div
                          key={level}
                          className={`h-1.5 flex-1 rounded-full transition-all ${
                            form.password.length >= level * 3
                              ? level <= 1 ? 'bg-red-400' : level <= 2 ? 'bg-yellow-400' : level <= 3 ? 'bg-green-400' : 'bg-primary'
                              : 'bg-gray-200'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  id="register-submit"
                  disabled={loading}
                  className="btn-primary w-full text-center disabled:opacity-50"
                >
                  {loading ? 'Creating account...' : 'Create Account'}
                </button>
              </form>
            </>
          ) : (
            /* OTP Verification */
            <>
              <h1 className="text-2xl font-bold text-gray-900 mb-1" id="otp-title">Verify your phone</h1>
              <p className="text-gray-500 mb-2">Enter the 6-digit OTP sent to</p>
              <p className="text-primary font-semibold mb-1">+91 {form.phone}</p>
              {otpMessage && (
                <p className="text-sm text-accent font-medium mb-4 p-2 bg-accent-light rounded-lg">
                  💡 {otpMessage}
                </p>
              )}

              {error && (
                <div className="mb-4 p-3 rounded-xl bg-danger-light text-danger text-sm font-medium border border-red-200">
                  {error}
                </div>
              )}

              <form onSubmit={handleVerifyOTP} className="space-y-5">
                <div className="flex justify-center gap-3">
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <input
                      key={i}
                      type="text"
                      maxLength={1}
                      className="otp-input"
                      value={otp[i] || ''}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '');
                        const newOtp = otp.split('');
                        newOtp[i] = val;
                        setOtp(newOtp.join(''));
                        // Auto-focus next
                        if (val && e.target.nextElementSibling) {
                          (e.target.nextElementSibling as HTMLInputElement).focus();
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Backspace' && !otp[i] && (e.target as HTMLElement).previousElementSibling) {
                          ((e.target as HTMLElement).previousElementSibling as HTMLInputElement).focus();
                        }
                      }}
                    />
                  ))}
                </div>

                <button
                  type="submit"
                  id="otp-submit"
                  disabled={loading || otp.length < 6}
                  className="btn-primary w-full text-center disabled:opacity-50"
                >
                  {loading ? 'Verifying...' : 'Verify OTP'}
                </button>
              </form>

              <button
                onClick={() => setShowOTP(false)}
                className="mt-4 text-sm text-gray-500 hover:text-primary mx-auto block"
              >
                ← Back to registration
              </button>
            </>
          )}

          <div className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{' '}
            <Link href="/login" className="text-primary font-semibold hover:underline">
              Login
            </Link>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 mt-6 text-gray-400 text-xs">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          <span>256-bit encrypted · Data never shared</span>
        </div>
      </div>
    </div>
  );
}
