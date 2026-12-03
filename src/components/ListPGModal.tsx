import React, { useState } from 'react';
import { CheckCircle2, PlusCircle, X } from 'lucide-react';
import { ALL_AMENITIES, PG_IMAGES, POPULAR_CITIES } from '../data/seedListings';
import { useFirebase } from '../context/FirebaseContext';
import { PGType } from '../types';

interface ListPGModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRequireAuth: () => void;
  onCreated: (listingId: string) => void;
}

const IMAGE_CHOICES = [
  { label: 'Single Occupancy — Deluxe West Delhi', url: PG_IMAGES.gtbitSingleDeluxe },
  { label: 'Single Occupancy — Girls Room', url: PG_IMAGES.gtbitSingleGirls },
  { label: 'Single Occupancy — Private Studio', url: PG_IMAGES.gtbitSingleStudio },
  { label: 'Double Occupancy — Boys Twin', url: PG_IMAGES.gtbitDoubleBoys },
  { label: 'Double Occupancy — Girls Twin', url: PG_IMAGES.gtbitDoubleGirls },
  { label: 'Double Occupancy — Co-Living Twin', url: PG_IMAGES.gtbitDoubleColiving },
  { label: 'Modern Single / Twin Room', url: PG_IMAGES.dream },
  { label: 'Sunlit City View Room', url: PG_IMAGES.comfort },
  { label: 'Balcony Studio Room', url: PG_IMAGES.happyHome },
  { label: 'Twin Sharing Study Room', url: PG_IMAGES.girlsStudio },
  { label: 'Co-living Lounge & Dining', url: PG_IMAGES.colivingLounge },
  { label: 'North Campus Student Room', url: PG_IMAGES.delhiNorthCampus },
];

export const ListPGModal: React.FC<ListPGModalProps> = ({
  isOpen,
  onClose,
  onRequireAuth,
  onCreated,
}) => {
  const { user, userProfile, createPGListing } = useFirebase();
  const [name, setName] = useState('');
  const [city, setCity] = useState('Noida');
  const [locality, setLocality] = useState('');
  const [address, setAddress] = useState('');
  const [pgType, setPgType] = useState<PGType>('Boys PG');
  const [monthlyRent, setMonthlyRent] = useState(8000);
  const [securityDeposit, setSecurityDeposit] = useState(8000);
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState(PG_IMAGES.dream);
  const [amenities, setAmenities] = useState<string[]>(['AC', 'WiFi', 'Meals', 'CCTV']);
  const [roomTypes, setRoomTypes] = useState<string[]>(['Single Sharing', 'Double Sharing']);
  const [ownerName, setOwnerName] = useState(userProfile?.displayName || user?.displayName || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const toggleAmenity = (item: string) => {
    setAmenities((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  };

  const toggleRoomType = (room: string) => {
    setRoomTypes((prev) =>
      prev.includes(room) ? prev.filter((r) => r !== room) : [...prev, room]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!user) {
      onClose();
      onRequireAuth();
      return;
    }

    if (name.trim().length < 2) {
      setError('PG name must be at least 2 characters.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Please write a brief description (at least 10 characters).');
      return;
    }
    if (amenities.length === 0) {
      setError('Select at least one amenity.');
      return;
    }

    setSubmitting(true);
    try {
      const id = await createPGListing({
        name: name.trim(),
        city,
        locality: locality.trim() || `${city} Central`,
        address: address.trim() || `${locality.trim()}, ${city}`,
        pgType,
        monthlyRent: Number(monthlyRent) || 7500,
        securityDeposit: Number(securityDeposit) || 7500,
        description: description.trim(),
        imageUrl,
        amenities,
        roomTypes: roomTypes.length > 0 ? roomTypes : ['Double Sharing'],
        rules: [
          'Valid ID proof required at check-in',
          'No smoking inside rooms',
          '1 month prior notice before move-out',
        ],
        nearbyLandmarks: [`Near ${locality.trim() || city} Metro & Market`],
        ownerName: ownerName.trim() || user.displayName || 'PG Owner',
      });
      setName('');
      setLocality('');
      setAddress('');
      setDescription('');
      onCreated(id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create listing.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#141B34]/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="list-pg-title"
    >
      <div className="relative bg-white rounded-[26px] max-w-2xl w-full p-6 sm:p-8 my-8 pghub-card-shadow border border-blue-100 max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <h2 id="list-pg-title" className="font-display font-extrabold text-2xl text-[#141B34]">
          List Your PG on PGHub
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Publish your verified paying guest accommodation directly to students and working professionals.
        </p>

        {!user ? (
          <div className="mt-6 p-6 rounded-2xl bg-[#F8FAFF] border border-blue-100 text-center">
            <p className="text-sm text-slate-700 font-medium mb-4">
              Please sign in with your Google account to publish and manage PG listings.
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onRequireAuth();
              }}
              className="px-6 py-2.5 rounded-full bg-[#2463F5] text-white text-sm font-semibold hover:bg-[#1A53DB] cursor-pointer"
            >
              Sign In with Google
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">PG Name *</label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sunrise Comfort PG"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFF] border border-slate-200 text-sm focus:outline-none focus:border-[#2463F5]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">PG Type *</label>
                <select
                  value={pgType}
                  onChange={(e) => setPgType(e.target.value as PGType)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFF] border border-slate-200 text-sm focus:outline-none focus:border-[#2463F5]"
                >
                  <option value="Boys PG">Boys PG</option>
                  <option value="Girls PG">Girls PG</option>
                  <option value="Co-living">Co-living</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">City *</label>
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
                  <option value="Pune">Pune</option>
                  <option value="Hyderabad">Hyderabad</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Locality / Sector *</label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  placeholder="e.g. Sector 62, Noida"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFF] border border-slate-200 text-sm focus:outline-none focus:border-[#2463F5]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Monthly Rent (₹) *</label>
                <input
                  type="number"
                  required
                  min={1500}
                  max={150000}
                  value={monthlyRent}
                  onChange={(e) => setMonthlyRent(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFF] border border-slate-200 text-sm tabular-nums focus:outline-none focus:border-[#2463F5]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Security Deposit (₹)</label>
                <input
                  type="number"
                  min={0}
                  max={300000}
                  value={securityDeposit}
                  onChange={(e) => setSecurityDeposit(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFF] border border-slate-200 text-sm tabular-nums focus:outline-none focus:border-[#2463F5]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Owner / Host Name *</label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFF] border border-slate-200 text-sm focus:outline-none focus:border-[#2463F5]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Full Address *</label>
              <input
                type="text"
                required
                maxLength={240}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House/Plot number, street, landmark, PIN code"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFF] border border-slate-200 text-sm focus:outline-none focus:border-[#2463F5]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Description *</label>
              <textarea
                rows={3}
                required
                minLength={10}
                maxLength={2000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe room sizes, meals, security, study facilities, and nearby colleges or tech parks..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFF] border border-slate-200 text-sm focus:outline-none focus:border-[#2463F5] resize-none"
              />
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-600 mb-2">Room Preview Photo</p>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {IMAGE_CHOICES.map((img) => (
                  <button
                    key={img.url}
                    type="button"
                    onClick={() => setImageUrl(img.url)}
                    className={`relative aspect-[4/3] rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
                      imageUrl === img.url ? 'border-[#2463F5] ring-2 ring-[#2463F5]/20' : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img.url}
                      alt={img.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    {imageUrl === img.url && (
                      <CheckCircle2 className="w-4 h-4 text-white bg-[#2463F5] rounded-full absolute top-1 right-1" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-600 mb-2">Room Sharing Types</p>
              <div className="flex flex-wrap gap-2">
                {['Single Sharing', 'Double Sharing', 'Triple Sharing'].map((room) => (
                  <button
                    key={room}
                    type="button"
                    onClick={() => toggleRoomType(room)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                      roomTypes.includes(room)
                        ? 'bg-blue-50 border-[#2463F5] text-[#2463F5]'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    {room}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-600 mb-2">Amenities</p>
              <div className="flex flex-wrap gap-2">
                {ALL_AMENITIES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleAmenity(item)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                      amenities.includes(item)
                        ? 'bg-blue-50 border-[#2463F5] text-[#2463F5]'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-full border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#2463F5] hover:bg-[#1A53DB] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
              >
                <PlusCircle className="w-4 h-4" />
                <span>{submitting ? 'Publishing...' : 'Publish PG Listing'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
