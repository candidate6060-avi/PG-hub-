import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  LogOut,
  PlusCircle,
  Save,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { POPULAR_CITIES, SEED_PG_LISTINGS } from '../data/seedListings';
import { UserRole } from '../types';

interface ProfileAuthPageProps {
  onOpenAuthModal: () => void;
  onOpenListPGModal: () => void;
}

export const ProfileAuthPage: React.FC<ProfileAuthPageProps> = ({
  onOpenAuthModal,
  onOpenListPGModal,
}) => {
  const {
    user,
    userProfile,
    userPrivate,
    isAdmin,
    signOut,
    updateUserProfileDetails,
    seedCatalogToFirestore,
  } = useFirebase();

  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [city, setCity] = useState('Noida');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState('');
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.displayName || '');
      setRole(userProfile.role || 'student');
      setCity(userProfile.city || 'Noida');
    }
    if (userPrivate) {
      setPhone(userPrivate.phone || '');
    }
  }, [userProfile, userPrivate]);

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-[26px] p-9 pghub-card-shadow border border-blue-100">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#2463F5] flex items-center justify-center mx-auto mb-4">
            <UserIcon className="w-7 h-7" />
          </div>
          <h1 className="font-display font-extrabold text-2xl text-[#141B34]">
            Login or Create Your PGHub Account
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Use one-tap Google Sign-In to manage your PG wishlist, track owner inquiries, and list PG rooms securely.
          </p>
          <button
            type="button"
            onClick={onOpenAuthModal}
            className="mt-6 px-7 py-3 rounded-full bg-[#2463F5] hover:bg-[#1A53DB] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Continue with Google
          </button>
        </div>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedToast('');
    try {
      await updateUserProfileDetails({
        displayName: displayName.trim() || user.displayName || 'PGHub Member',
        role,
        city,
        phone: phone.trim(),
      });
      setSavedToast('Profile settings saved to Firestore.');
    } finally {
      setSaving(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    setSavedToast('');
    try {
      const count = await seedCatalogToFirestore();
      setSavedToast(`Synced ${count} verified PGHub catalog listings into Firestore.`);
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="bg-white rounded-[26px] p-6 sm:p-8 pghub-card-shadow border border-blue-100/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-4">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={displayName || 'User'}
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-full object-cover border-2 border-blue-100"
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-blue-50 text-[#2463F5] flex items-center justify-center font-display font-bold text-xl">
                {(displayName || user.email || 'U').slice(0, 1).toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="font-display font-extrabold text-2xl text-[#141B34]">
                {displayName || user.displayName}
              </h1>
              <p className="text-sm text-slate-500">{user.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenListPGModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F3F7FF] text-[#2463F5] text-xs font-semibold hover:bg-blue-100 cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>List a PG</span>
            </button>
            <button
              type="button"
              onClick={() => signOut()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-50 text-rose-600 text-xs font-semibold hover:bg-rose-100 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {savedToast && (
          <div className="mt-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{savedToast}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Display Name</label>
              <input
                type="text"
                required
                maxLength={100}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFF] border border-slate-200 text-sm focus:outline-none focus:border-[#2463F5]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Account Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFF] border border-slate-200 text-sm focus:outline-none focus:border-[#2463F5]"
              >
                <option value="student">Student / Working Professional</option>
                <option value="owner">PG Owner / Host</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Preferred City</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFF] border border-slate-200 text-sm focus:outline-none focus:border-[#2463F5]"
              >
                {POPULAR_CITIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Phone Number (Private)
              </label>
              <input
                type="tel"
                maxLength={20}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFF] border border-slate-200 text-sm focus:outline-none focus:border-[#2463F5]"
              />
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
            <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Your email and phone are isolated in owner-only private storage.</span>
            </p>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#2463F5] hover:bg-[#1A53DB] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </div>
        </form>

        {isAdmin && (
          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-bold text-sm text-[#141B34]">
                Admin Catalog Tools
              </h2>
              <p className="text-xs text-slate-500">
                Populate all {SEED_PG_LISTINGS.length} starter PGHub listings into your live Firestore collection.
              </p>
            </div>
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeed}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#2463F5] text-[#2463F5] hover:bg-blue-50 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              <Database className="w-4 h-4" />
              <span>{seeding ? 'Syncing Catalog...' : 'Sync Starter Listings to Firestore'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
