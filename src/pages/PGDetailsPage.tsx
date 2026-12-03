import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BedDouble,
  CheckCircle2,
  Clock,
  Heart,
  MapPin,
  Navigation,
  Send,
  ShieldCheck,
  Star,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { OccupancyType, PGListing } from '../types';
import { formatINR } from '../data/seedListings';
import { useFirebase } from '../context/FirebaseContext';
import { PGPropertyMap } from '../components/PGPropertyMap';

interface PGDetailsPageProps {
  listing: PGListing;
  isFavorite: boolean;
  onBack: () => void;
  onToggleFavorite: (listing: PGListing) => void;
  onRequireAuth: () => void;
  onDeleted: () => void;
}

export const PGDetailsPage: React.FC<PGDetailsPageProps> = ({
  listing,
  isFavorite,
  onBack,
  onToggleFavorite,
  onRequireAuth,
  onDeleted,
}) => {
  const { user, userProfile, userPrivate, isAdmin, submitInquiry, deletePGListing } = useFirebase();
  const hasOccupancyPhotos = Boolean(
    listing.occupancyPhotos?.single && listing.occupancyPhotos?.double
  );
  const galleryItems = useMemo(() => {
    if (hasOccupancyPhotos) {
      const items: { url: string; label: string; occ: 'Single Sharing' | 'Double Sharing' }[] = [];
      if (listing.primaryOccupancy === 'Single Sharing') {
        if (listing.occupancyPhotos?.single) {
          items.push({
            url: listing.occupancyPhotos.single,
            label: 'Single Occupancy (1 Bed)',
            occ: 'Single Sharing',
          });
        }
        if (listing.occupancyPhotos?.double) {
          items.push({
            url: listing.occupancyPhotos.double,
            label: 'Double Occupancy (2 Beds)',
            occ: 'Double Sharing',
          });
        }
      } else {
        if (listing.occupancyPhotos?.double) {
          items.push({
            url: listing.occupancyPhotos.double,
            label: 'Double Occupancy (2 Beds)',
            occ: 'Double Sharing',
          });
        }
        if (listing.occupancyPhotos?.single) {
          items.push({
            url: listing.occupancyPhotos.single,
            label: 'Single Occupancy (1 Bed)',
            occ: 'Single Sharing',
          });
        }
      }
      return items;
    }
    const urls = listing.gallery.length > 0 ? listing.gallery : [listing.imageUrl];
    return urls.map((url, idx) => ({
      url,
      label: `Room View ${idx + 1}`,
      occ: 'Double Sharing' as const,
    }));
  }, [listing, hasOccupancyPhotos]);

  const [activeImage, setActiveImage] = useState(0);

  // Inquiry form state
  const [fullName, setFullName] = useState(userProfile?.displayName || user?.displayName || '');
  const [phone, setPhone] = useState(userPrivate?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [moveInDate, setMoveInDate] = useState(() => {
    const nextWeek = new Date(Date.now() + 7 * 86400000);
    return nextWeek.toISOString().split('T')[0];
  });
  const [occupancyType, setOccupancyType] = useState<OccupancyType>(
    listing.primaryOccupancy || 'Double Sharing'
  );
  const [message, setMessage] = useState(
    `Hi ${listing.ownerName}, I am interested in visiting ${listing.name} in ${listing.locality}. Please share room availability.`
  );
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setActiveImage(0);
    setOccupancyType(listing.primaryOccupancy || 'Double Sharing');
    setMessage(
      `Hi ${listing.ownerName}, I am interested in visiting ${listing.name} in ${listing.locality}. Please share room availability.`
    );
    setSubmitted(false);
  }, [listing.id, listing.ownerName, listing.name, listing.locality, listing.primaryOccupancy]);

  const selectOccupancyView = (occ: OccupancyType) => {
    setOccupancyType(occ);
    if (hasOccupancyPhotos) {
      const idx = galleryItems.findIndex((item) => item.occ === occ);
      if (idx !== -1) setActiveImage(idx);
    }
  };

  const activeDisplayedRent = useMemo(() => {
    if (occupancyType === 'Single Sharing' && listing.occupancyRent?.single) {
      return listing.occupancyRent.single;
    }
    if (occupancyType === 'Double Sharing' && listing.occupancyRent?.double) {
      return listing.occupancyRent.double;
    }
    return listing.monthlyRent;
  }, [occupancyType, listing.occupancyRent, listing.monthlyRent]);

  const canDelete = Boolean(
    listing.isFromFirestore && user && (listing.ownerId === user.uid || isAdmin)
  );

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!user) {
      onRequireAuth();
      return;
    }

    if (fullName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!/^[+\d\s-]{8,20}$/.test(phone.trim())) {
      setFormError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!email.includes('@')) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 5) {
      setFormError('Please include a brief message for the PG owner.');
      return;
    }

    setSubmitting(true);
    try {
      await submitInquiry({
        listingId: listing.id,
        listingName: listing.name,
        city: listing.city,
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        moveInDate,
        occupancyType,
        message: message.trim(),
      });
      setSubmitted(true);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to send inquiry right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deletePGListing(listing.id);
      onDeleted();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Breadcrumb / Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#2463F5] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Explore PGs</span>
        </button>

        <div className="flex items-center gap-2.5">
          {canDelete && (
            <button
              type="button"
              disabled={deleting}
              onClick={handleDelete}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-50 text-rose-600 text-xs font-semibold hover:bg-rose-100 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{deleting ? 'Removing...' : 'Delete Listing'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onToggleFavorite(listing)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-semibold transition-colors cursor-pointer ${
              isFavorite
                ? 'bg-rose-50 border-rose-200 text-rose-600'
                : 'bg-white border-slate-200 text-[#141B34] hover:border-[#2463F5] hover:text-[#2463F5]'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
            <span>{isFavorite ? 'Saved in Wishlist' : 'Save to Wishlist'}</span>
          </button>
        </div>
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: Gallery + Details */}
        <div className="lg:col-span-8 space-y-6">
          {/* Interactive Gallery */}
          <div className="bg-white rounded-[24px] p-3 pghub-card-shadow border border-slate-100">
            {hasOccupancyPhotos && (
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
                <span className="text-xs font-semibold text-slate-600">
                  Room Photos by Occupancy
                </span>
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F4F7FE]">
                  {(['Single Sharing', 'Double Sharing'] as const).map((occ) => {
                    const idx = galleryItems.findIndex((g) => g.occ === occ);
                    const isActive = idx !== -1 && activeImage === idx;
                    return (
                      <button
                        key={occ}
                        type="button"
                        onClick={() => selectOccupancyView(occ)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                          isActive
                            ? 'bg-white text-[#2463F5] shadow-xs'
                            : 'text-slate-600 hover:text-[#141B34]'
                        }`}
                      >
                        {occ === 'Single Sharing' ? 'Single Occupancy (1 Bed)' : 'Double Occupancy (2 Beds)'}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="relative aspect-[16/10] rounded-[18px] overflow-hidden bg-blue-50">
              <img
                src={galleryItems[activeImage]?.url || listing.imageUrl}
                alt={`${listing.name} — ${galleryItems[activeImage]?.label || 'room view'}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 backdrop-blur-xs shadow-sm">
                <Star className="w-4 h-4 text-emerald-500 fill-emerald-500" />
                <span className="text-sm font-bold text-[#141B34] tabular-nums">
                  {listing.rating.toFixed(1)}
                </span>
                <span className="text-xs text-slate-500 tabular-nums">
                  ({listing.reviewCount} reviews)
                </span>
              </div>
              {hasOccupancyPhotos && galleryItems[activeImage] && (
                <div className="absolute bottom-4 right-4 px-3 py-1.5 rounded-xl bg-[#141B34]/80 backdrop-blur-xs text-white text-xs font-semibold">
                  {galleryItems[activeImage].label}
                </div>
              )}
            </div>

            {galleryItems.length > 1 && (
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {galleryItems.map((item, idx) => (
                  <button
                    key={`${item.url}-${idx}`}
                    type="button"
                    onClick={() => {
                      setActiveImage(idx);
                      if (hasOccupancyPhotos) setOccupancyType(item.occ);
                    }}
                    className={`group text-left rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                      idx === activeImage
                        ? 'border-[#2463F5] ring-2 ring-[#2463F5]/20'
                        : 'border-slate-100 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                      <img
                        src={item.url}
                        alt={`${listing.name} ${item.label}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {hasOccupancyPhotos && (
                      <div className="px-2 py-1.5 bg-white text-[11px] font-semibold text-[#141B34] truncate">
                        {item.label}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Core Summary & Description */}
          <div className="bg-white rounded-[24px] p-6 sm:p-7 pghub-card-shadow border border-slate-100">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500 mb-1.5">
                  <span className="text-[#2463F5]">{listing.pgType}</span>
                  <span aria-hidden="true">&middot;</span>
                  <span>{listing.city}</span>
                  {listing.verified && (
                    <>
                      <span aria-hidden="true">&middot;</span>
                      <span className="inline-flex items-center gap-1 text-emerald-600">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        PGHub Verified
                      </span>
                    </>
                  )}
                </div>
                <h1 className="font-display font-extrabold text-[26px] sm:text-[32px] text-[#141B34] tracking-[-0.02em]">
                  {listing.name}
                </h1>
                <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-600">
                  <MapPin className="w-4 h-4 text-[#2463F5] shrink-0" />
                  <span>{listing.address}</span>
                </p>
              </div>

              <div className="text-left sm:text-right">
                <div className="font-display font-extrabold text-[28px] text-[#2463F5] tabular-nums leading-none">
                  {formatINR(activeDisplayedRent)}
                  <span className="text-sm font-medium text-slate-500">/month</span>
                </div>
                <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
                  {hasOccupancyPhotos ? `${occupancyType} · ` : ''}Security Deposit: {formatINR(listing.securityDeposit)}
                </p>
              </div>
            </div>

            {/* Room Sharing Options */}
            <div className="py-5 border-b border-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h2 className="font-display font-bold text-base text-[#141B34]">
                  Available Occupancy Options
                </h2>
                {hasOccupancyPhotos && (
                  <span className="text-xs text-slate-500">
                    Select an occupancy to preview its room photo
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {listing.roomTypes.map((room, i) => {
                  const isSingle = room.toLowerCase().includes('single');
                  const isTriple = room.toLowerCase().includes('triple');
                  const estRent = isSingle
                    ? listing.occupancyRent?.single ?? listing.monthlyRent + 2500
                    : isTriple
                      ? Math.max(4500, listing.monthlyRent - 1200)
                      : listing.occupancyRent?.double ?? listing.monthlyRent;
                  const occKey: OccupancyType = isSingle
                    ? 'Single Sharing'
                    : isTriple
                      ? 'Triple Sharing'
                      : 'Double Sharing';
                  const isSelected = occupancyType === occKey;
                  return (
                    <button
                      key={`${room}-${i}`}
                      type="button"
                      onClick={() => selectOccupancyView(occKey)}
                      className={`rounded-2xl p-3.5 flex items-center justify-between border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-blue-50/80 border-[#2463F5] shadow-xs'
                          : 'bg-[#F8FAFF] border-blue-100/80 hover:border-blue-300'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <BedDouble className="w-4.5 h-4.5 text-[#2463F5]" />
                        <span className="text-sm font-semibold text-[#141B34]">{room}</span>
                      </div>
                      <span className="text-sm font-bold text-[#2463F5] tabular-nums">
                        {formatINR(estRent)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* About the PG */}
            <div className="py-5 border-b border-slate-100">
              <h2 className="font-display font-bold text-base text-[#141B34] mb-2.5">
                About This PG
              </h2>
              <p className="text-[15px] text-slate-600 leading-relaxed">{listing.description}</p>
            </div>

            {/* Amenities */}
            <div className="py-5 border-b border-slate-100">
              <h2 className="font-display font-bold text-base text-[#141B34] mb-3.5">
                Included Amenities
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {listing.amenities.map((amenity) => (
                  <div
                    key={amenity}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#F8FAFF] text-sm font-medium text-[#141B34]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#2463F5] shrink-0" />
                    <span className="truncate">{amenity}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* House Rules & Nearby Landmarks */}
            <div className="pt-5 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h2 className="font-display font-bold text-base text-[#141B34] mb-3 flex items-center gap-2">
                  <Clock className="w-4.5 h-4.5 text-[#2463F5]" />
                  <span>Rules &amp; Regulations</span>
                </h2>
                <ul className="space-y-2.5 text-sm text-slate-600">
                  {listing.rules.map((rule, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2463F5] mt-2 shrink-0" />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h2 className="font-display font-bold text-base text-[#141B34] mb-3 flex items-center gap-2">
                  <Navigation className="w-4.5 h-4.5 text-[#2463F5]" />
                  <span>Nearby Colleges, Metro &amp; Hubs</span>
                </h2>
                <ul className="space-y-2.5 text-sm text-slate-600">
                  {listing.nearbyLandmarks.map((spot, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                      <span>{spot}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Interactive Google Maps Property Location Section */}
          <div className="bg-white rounded-[24px] p-6 sm:p-7 pghub-card-shadow border border-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="font-display font-bold text-lg text-[#141B34]">
                  Exact Property Location
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Explore the neighbourhood around {listing.name} in {listing.locality}
                </p>
              </div>
            </div>
            <PGPropertyMap listing={listing} />
          </div>
        </div>

        {/* RIGHT COLUMN: Sticky Owner Contact & Inquiry Form */}
        <aside className="lg:col-span-4 lg:sticky lg:top-[88px]">
          <div className="bg-white rounded-[24px] p-6 pghub-card-shadow border border-blue-100/80">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="w-11 h-11 rounded-full bg-blue-50 text-[#2463F5] flex items-center justify-center shrink-0">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Property Host</p>
                <h2 className="font-display font-bold text-base text-[#141B34]">
                  {listing.ownerName}
                </h2>
              </div>
            </div>

            {submitted ? (
              <div className="py-8 text-center">
                <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-display font-bold text-lg text-[#141B34]">
                  Inquiry Sent to Owner
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  Your visit request for <strong>{listing.name}</strong> has been saved to your account. {listing.ownerName} will reach out shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-5 px-5 py-2.5 rounded-full bg-[#F3F7FF] text-[#2463F5] text-sm font-semibold hover:bg-blue-100 transition-colors cursor-pointer"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="mt-4 space-y-3.5">
                <div>
                  <h3 className="font-display font-bold text-[17px] text-[#141B34]">
                    Contact Owner / Schedule Visit
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Zero brokerage — direct response from the PG host.
                  </p>
                </div>

                {formError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                    {formError}
                  </div>
                )}

                <div>
                  <label htmlFor="inq-name" className="block text-xs font-semibold text-slate-600 mb-1">
                    Full Name
                  </label>
                  <input
                    id="inq-name"
                    type="text"
                    required
                    maxLength={100}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Aarav Sharma"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFF] border border-slate-200 text-sm text-[#141B34] focus:outline-none focus:border-[#2463F5] focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="inq-phone" className="block text-xs font-semibold text-slate-600 mb-1">
                      Phone Number
                    </label>
                    <input
                      id="inq-phone"
                      type="tel"
                      required
                      maxLength={20}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFF] border border-slate-200 text-sm text-[#141B34] focus:outline-none focus:border-[#2463F5] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="inq-date" className="block text-xs font-semibold text-slate-600 mb-1">
                      Expected Move-in
                    </label>
                    <input
                      id="inq-date"
                      type="date"
                      required
                      value={moveInDate}
                      onChange={(e) => setMoveInDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFF] border border-slate-200 text-sm text-[#141B34] focus:outline-none focus:border-[#2463F5] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="inq-email" className="block text-xs font-semibold text-slate-600 mb-1">
                    Email Address
                  </label>
                  <input
                    id="inq-email"
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFF] border border-slate-200 text-sm text-[#141B34] focus:outline-none focus:border-[#2463F5] focus:bg-white"
                  />
                </div>

                <div>
                  <label htmlFor="inq-occ" className="block text-xs font-semibold text-slate-600 mb-1">
                    Preferred Sharing
                  </label>
                  <select
                    id="inq-occ"
                    value={occupancyType}
                    onChange={(e) => selectOccupancyView(e.target.value as OccupancyType)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFF] border border-slate-200 text-sm text-[#141B34] focus:outline-none focus:border-[#2463F5] focus:bg-white"
                  >
                    <option value="Single Sharing">Single Sharing</option>
                    <option value="Double Sharing">Double Sharing</option>
                    <option value="Triple Sharing">Triple Sharing</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="inq-msg" className="block text-xs font-semibold text-slate-600 mb-1">
                    Message to Owner
                  </label>
                  <textarea
                    id="inq-msg"
                    rows={3}
                    required
                    maxLength={1000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFF] border border-slate-200 text-sm text-[#141B34] focus:outline-none focus:border-[#2463F5] focus:bg-white resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#2463F5] hover:bg-[#1A53DB] text-white text-sm font-semibold transition-colors cursor-pointer shadow-md shadow-blue-500/20 disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {!user
                      ? 'Sign in with Google to Send Inquiry'
                      : submitting
                        ? 'Sending Inquiry...'
                        : 'Send Inquiry to Owner'}
                  </span>
                </button>
              </form>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
