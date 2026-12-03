import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Heart,
  MapPin,
  Star,
  Utensils,
  Wifi,
  Wind,
} from 'lucide-react';
import { PGListing } from '../types';
import { formatINR } from '../data/seedListings';

interface PGCardProps {
  listing: PGListing;
  isFavorite: boolean;
  onToggleFavorite: (listing: PGListing) => void;
  onViewDetails: (listing: PGListing) => void;
}

const getAmenityIcon = (amenity: string) => {
  const lower = amenity.toLowerCase();
  if (lower.includes('ac')) return <Wind className="w-3.5 h-3.5 text-slate-500 shrink-0" />;
  if (lower.includes('wifi')) return <Wifi className="w-3.5 h-3.5 text-slate-500 shrink-0" />;
  if (lower.includes('meal')) return <Utensils className="w-3.5 h-3.5 text-slate-500 shrink-0" />;
  return null;
};

export const PGCard: React.FC<PGCardProps> = ({
  listing,
  isFavorite,
  onToggleFavorite,
  onViewDetails,
}) => {
  const [imgError, setImgError] = useState(false);
  const hasOccupancyToggle = Boolean(
    listing.occupancyPhotos?.single && listing.occupancyPhotos?.double
  );
  const [selectedOcc, setSelectedOcc] = useState<'single' | 'double'>(
    listing.primaryOccupancy === 'Single Sharing' ? 'single' : 'double'
  );

  const displayedImage = hasOccupancyToggle
    ? selectedOcc === 'single'
      ? listing.occupancyPhotos?.single || listing.imageUrl
      : listing.occupancyPhotos?.double || listing.imageUrl
    : listing.imageUrl;

  const displayedRent = hasOccupancyToggle
    ? selectedOcc === 'single'
      ? listing.occupancyRent?.single ?? listing.monthlyRent
      : listing.occupancyRent?.double ?? listing.monthlyRent
    : listing.monthlyRent;

  const visibleAmenities = listing.amenities.slice(0, 3);

  return (
    <article className="group bg-white rounded-[20px] p-3 border border-slate-100/90 pghub-card-shadow hover:pghub-card-shadow-hover hover:-translate-y-1 transition-all duration-200 flex flex-col">
      {/* Photo container */}
      <div
        onClick={() => onViewDetails(listing)}
        className="relative h-48 sm:h-52 rounded-[14px] overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-100 cursor-pointer"
      >
        {!imgError && displayedImage ? (
          <img
            src={displayedImage}
            alt={
              hasOccupancyToggle
                ? `${listing.name} ${selectedOcc === 'single' ? 'Single Occupancy' : 'Double Occupancy'} room in ${listing.locality}`
                : `${listing.name} in ${listing.locality}`
            }
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-[#2463F5]/60 p-4 text-center">
            <Building2 className="w-10 h-10 mb-2" />
            <span className="text-xs font-medium text-slate-600">{listing.name}</span>
          </div>
        )}

        {/* Rating badge bottom-left (matches reference image) */}
        <div className="absolute bottom-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/95 backdrop-blur-xs shadow-sm">
          <Star className="w-3.5 h-3.5 text-emerald-500 fill-emerald-500" />
          <span className="text-xs font-bold text-[#141B34] tabular-nums">
            {listing.rating.toFixed(1)}
          </span>
        </div>

        {/* Wishlist Heart top-right */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(listing);
          }}
          aria-label={isFavorite ? `Remove ${listing.name} from wishlist` : `Save ${listing.name} to wishlist`}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center bg-white/95 backdrop-blur-xs shadow-sm transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2463F5] ${
            isFavorite
              ? 'text-rose-500 scale-105'
              : 'text-[#141B34] hover:text-rose-500 hover:scale-105'
          }`}
        >
          <Heart className={`w-4.5 h-4.5 ${isFavorite ? 'fill-rose-500' : ''}`} />
        </button>
      </div>

      {/* Body content */}
      <div className="pt-3.5 px-1.5 pb-1 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3
              onClick={() => onViewDetails(listing)}
              className="font-display font-bold text-[17px] text-[#141B34] truncate cursor-pointer hover:text-[#2463F5] transition-colors"
            >
              {listing.name}
            </h3>
            <p className="mt-0.5 flex items-center gap-1 text-[13px] text-slate-500 truncate">
              <MapPin className="w-3.5 h-3.5 text-[#2463F5] shrink-0" />
              <span className="truncate">{listing.locality}</span>
            </p>
          </div>

          <div className="text-right shrink-0">
            <div className="font-display font-extrabold text-[17px] text-[#141B34] tabular-nums leading-tight">
              {formatINR(displayedRent)}
              <span className="text-[11px] font-medium text-slate-500 ml-0.5">/month</span>
            </div>
            <div className="text-[11px] font-medium text-slate-500 mt-0.5">{listing.pgType}</div>
          </div>
        </div>

        {/* Interactive Single vs Double Occupancy Photo Switcher */}
        {hasOccupancyToggle && (
          <div className="mt-3 flex items-center gap-1 p-1 rounded-xl bg-[#F4F7FE]">
            <button
              type="button"
              onClick={() => {
                setImgError(false);
                setSelectedOcc('single');
              }}
              className={`flex-1 py-1.5 px-2.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                selectedOcc === 'single'
                  ? 'bg-white text-[#2463F5] shadow-xs'
                  : 'text-slate-600 hover:text-[#141B34]'
              }`}
            >
              Single (1 Bed)
            </button>
            <button
              type="button"
              onClick={() => {
                setImgError(false);
                setSelectedOcc('double');
              }}
              className={`flex-1 py-1.5 px-2.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                selectedOcc === 'double'
                  ? 'bg-white text-[#2463F5] shadow-xs'
                  : 'text-slate-600 hover:text-[#141B34]'
              }`}
            >
              Double (2 Beds)
            </button>
          </div>
        )}

        {/* Divider & bottom row */}
        <div className="mt-auto pt-3.5">
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 text-xs font-medium text-slate-600 min-w-0 overflow-hidden">
              {visibleAmenities.map((item) => (
                <span key={item} className="inline-flex items-center gap-1 whitespace-nowrap">
                  {getAmenityIcon(item)}
                  <span>{item}</span>
                </span>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onViewDetails(listing)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2463F5] hover:bg-[#1A53DB] text-white text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer shadow-sm shadow-blue-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2463F5]"
            >
              <span>View Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
