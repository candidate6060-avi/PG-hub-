import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Heart,
  LogIn,
  Mail,
  MessageSquare,
} from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { PGListing } from '../types';
import { PGCard } from '../components/PGCard';

interface WishlistPageProps {
  onExplore: () => void;
  onViewDetails: (listing: PGListing) => void;
  onToggleFavorite: (listing: PGListing) => void;
  onOpenAuthModal: () => void;
}

export const WishlistPage: React.FC<WishlistPageProps> = ({
  onExplore,
  onViewDetails,
  onToggleFavorite,
  onOpenAuthModal,
}) => {
  const { user, listings, favorites, inquiries, closeInquiry } = useFirebase();
  const [activeTab, setActiveTab] = useState<'wishlist' | 'inquiries'>('wishlist');
  const [closingId, setClosingId] = useState<string | null>(null);

  const savedListings = listings.filter((pg) => Boolean(favorites[pg.id]));

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="bg-white rounded-[26px] p-10 pghub-card-shadow border border-blue-100/80">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#2463F5] flex items-center justify-center mx-auto mb-4">
            <Heart className="w-7 h-7" />
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#141B34]">
            Save Your Favourite PGs
          </h1>
          <p className="mt-2.5 text-sm sm:text-[15px] text-slate-600 max-w-md mx-auto">
            Sign in with your Google account to sync your shortlisted PG rooms and track owner inquiries across devices.
          </p>
          <button
            type="button"
            onClick={onOpenAuthModal}
            className="mt-6 inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#2463F5] hover:bg-[#1A53DB] text-white text-sm font-semibold transition-colors cursor-pointer shadow-md shadow-blue-500/20"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In with Google</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-blue-100/80">
        <div>
          <h1 className="font-display font-extrabold text-[28px] sm:text-[32px] text-[#141B34] tracking-[-0.02em]">
            My Saved PGs &amp; Inquiries
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage your shortlisted stays and owner visit requests in one place.
          </p>
        </div>

        {/* Clean segmented control */}
        <div className="inline-flex items-center p-1 bg-white rounded-full border border-slate-200 self-start">
          <button
            type="button"
            onClick={() => setActiveTab('wishlist')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'wishlist'
                ? 'bg-[#2463F5] text-white'
                : 'text-slate-600 hover:text-[#141B34]'
            }`}
          >
            Wishlist ({savedListings.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('inquiries')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'inquiries'
                ? 'bg-[#2463F5] text-white'
                : 'text-slate-600 hover:text-[#141B34]'
            }`}
          >
            Sent Inquiries ({inquiries.length})
          </button>
        </div>
      </div>

      {activeTab === 'wishlist' ? (
        savedListings.length === 0 ? (
          <div className="mt-8 bg-white rounded-[24px] p-10 pghub-card-shadow border border-slate-100 text-center">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#2463F5] flex items-center justify-center mx-auto mb-4">
              <Heart className="w-6 h-6" />
            </div>
            <h2 className="font-display font-bold text-xl text-[#141B34]">
              Your wishlist is empty
            </h2>
            <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
              Tap the heart icon on any PG card to shortlist rooms you want to compare or visit.
            </p>
            <button
              type="button"
              onClick={onExplore}
              className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#2463F5] hover:bg-[#1A53DB] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>Explore Verified PGs</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {savedListings.map((pg) => (
              <PGCard
                key={pg.id}
                listing={pg}
                isFavorite={true}
                onToggleFavorite={onToggleFavorite}
                onViewDetails={onViewDetails}
              />
            ))}
          </div>
        )
      ) : inquiries.length === 0 ? (
        <div className="mt-8 bg-white rounded-[24px] p-10 pghub-card-shadow border border-slate-100 text-center">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#2463F5] flex items-center justify-center mx-auto mb-4">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h2 className="font-display font-bold text-xl text-[#141B34]">No inquiries sent yet</h2>
          <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
            Open any PG listing and submit the Contact Owner form to schedule a visit or ask about room availability.
          </p>
          <button
            type="button"
            onClick={onExplore}
            className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#2463F5] hover:bg-[#1A53DB] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <span>Browse PGs</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="mt-7 space-y-4">
          {inquiries.map((inq) => {
            const matchedPG = listings.find((l) => l.id === inq.listingId);
            return (
              <div
                key={inq.id}
                className="bg-white rounded-2xl p-5 sm:p-6 pghub-card-shadow border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
                    <span
                      className={
                        inq.status === 'closed'
                          ? 'text-slate-500'
                          : inq.status === 'contacted'
                            ? 'text-emerald-600'
                            : 'text-[#2463F5]'
                      }
                    >
                      Status: {inq.status.charAt(0).toUpperCase() + inq.status.slice(1)}
                    </span>
                    <span aria-hidden="true">&middot;</span>
                    <span>{inq.city}</span>
                    <span aria-hidden="true">&middot;</span>
                    <span>{inq.occupancyType}</span>
                  </div>
                  <h3 className="font-display font-bold text-lg text-[#141B34]">
                    {inq.listingName}
                  </h3>
                  <p className="text-sm text-slate-600">{inq.message}</p>
                  <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#2463F5]" />
                      Move-in: {inq.moveInDate}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-[#2463F5]" />
                      {inq.email}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  {matchedPG && (
                    <button
                      type="button"
                      onClick={() => onViewDetails(matchedPG)}
                      className="px-4 py-2 rounded-full bg-[#F3F7FF] text-[#2463F5] text-xs font-semibold hover:bg-blue-100 transition-colors cursor-pointer"
                    >
                      View PG
                    </button>
                  )}
                  {inq.status !== 'closed' && (
                    <button
                      type="button"
                      disabled={closingId === inq.id}
                      onClick={async () => {
                        setClosingId(inq.id);
                        try {
                          await closeInquiry(inq.id);
                        } finally {
                          setClosingId(null);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-[#141B34] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{closingId === inq.id ? 'Closing...' : 'Mark Closed'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
