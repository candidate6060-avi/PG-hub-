import React, { useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { POPULAR_CITIES } from '../data/seedListings';
import { UserRole } from '../types';
import { PGHubLogo } from './PGHubLogo';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { signInWithGoogle } = useFirebase();
  const [role, setRole] = useState<UserRole>('student');
  const [city, setCity] = useState('Noida');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      await signInWithGoogle(role, city);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Google sign-in was cancelled or blocked. Please allow popups and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#141B34]/45 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="relative bg-white rounded-[26px] max-w-md w-full p-7 sm:p-8 pghub-card-shadow border border-blue-100">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="mb-5">
          <PGHubLogo size="sm" />
          <h2
            id="auth-modal-title"
            className="mt-4 font-display font-extrabold text-2xl text-[#141B34] tracking-[-0.02em]"
          >
            Welcome to PGHub
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Sign in with Google to save your favourite PGs, contact verified owners, or list your PG accommodation.
          </p>
        </div>

        {/* Account Role */}
        <div className="space-y-4">
          <div>
            <p className="text-xs font-semibold text-slate-600 mb-2">I am joining as</p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setRole('student')}
                className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  role === 'student'
                    ? 'bg-blue-50 border-[#2463F5] text-[#2463F5]'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-blue-200'
                }`}
              >
                Student / Professional
              </button>
              <button
                type="button"
                onClick={() => setRole('owner')}
                className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  role === 'owner'
                    ? 'bg-blue-50 border-[#2463F5] text-[#2463F5]'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-blue-200'
                }`}
              >
                PG Owner / Host
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="auth-pref-city" className="block text-xs font-semibold text-slate-600 mb-1.5">
              Preferred City
            </label>
            <select
              id="auth-pref-city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFF] border border-slate-200 text-sm text-[#141B34] focus:outline-none focus:border-[#2463F5]"
            >
              {POPULAR_CITIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {error}
            </div>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleSignIn}
            className="w-full flex items-center justify-center gap-3 py-3.5 px-5 rounded-full bg-[#2463F5] hover:bg-[#1A53DB] text-white text-sm font-semibold transition-all cursor-pointer shadow-md shadow-blue-500/25 disabled:opacity-60"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 bg-white rounded-full p-0.5" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
              />
              <path
                fill="#34A853"
                d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
              />
              <path
                fill="#EA4335"
                d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
              />
            </svg>
            <span>{loading ? 'Signing in...' : 'Continue with Google'}</span>
          </button>

          <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500 pt-1">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Protected by Firebase Authentication</span>
          </p>
        </div>
      </div>
    </div>
  );
};
