import React, { useMemo } from 'react';
import {
  Filter,
  PlusCircle,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { ALL_AMENITIES, formatINR, POPULAR_CITIES } from '../data/seedListings';
import { PGFilterType, PGListing, SearchFilters } from '../types';
import { PGCard } from '../components/PGCard';

interface ExplorePageProps {
  listings: PGListing[];
  loading: boolean;
  filters: SearchFilters;
  favorites: Record<string, unknown>;
  onUpdateFilters: (next: Partial<SearchFilters>) => void;
  onResetFilters: () => void;
  onToggleFavorite: (listing: PGListing) => void;
  onViewDetails: (listing: PGListing) => void;
  onOpenListPGModal: () => void;
}

const PG_TYPES: PGFilterType[] = ['Any Type', 'Boys PG', 'Girls PG', 'Co-living'];

export const ExplorePage: React.FC<ExplorePageProps> = ({
  listings,
  loading,
  filters,
  favorites,
  onUpdateFilters,
  onResetFilters,
  onToggleFavorite,
  onViewDetails,
  onOpenListPGModal,
}) => {
  const cities = useMemo(() => {
    const names = new Set<string>(POPULAR_CITIES.map((c) => c.name));
    listings.forEach((l) => {
      if (l.city) names.add(l.city);
    });
    return ['All Cities', ...Array.from(names)];
  }, [listings]);

  const filteredListings = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    return listings
      .filter((pg) => {
        if (filters.city && filters.city !== 'All Cities') {
          if (pg.city.toLowerCase() !== filters.city.toLowerCase()) return false;
        }
        if (filters.pgType !== 'Any Type' && pg.pgType !== filters.pgType) {
          return false;
        }
        if (pg.monthlyRent < filters.minRent || pg.monthlyRent > filters.maxRent) {
          return false;
        }
        if (filters.amenities.length > 0) {
          const pgAmenLower = pg.amenities.map((a) => a.toLowerCase());
          const hasAll = filters.amenities.every((a) => pgAmenLower.includes(a.toLowerCase()));
          if (!hasAll) return false;
        }
        if (q) {
          const normalizedQ = q.replace(/harinagar/g, 'hari nagar');
          const hay = `${pg.name} ${pg.city} ${pg.locality} ${pg.address} ${pg.pgType} ${pg.amenities.join(' ')} ${pg.nearbyLandmarks.join(' ')} ${pg.description}`
            .toLowerCase()
            .replace(/harinagar/g, 'hari nagar');
          if (!hay.includes(normalizedQ)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (filters.sortBy === 'price_asc') return a.monthlyRent - b.monthlyRent;
        if (filters.sortBy === 'price_desc') return b.monthlyRent - a.monthlyRent;
        if (filters.sortBy === 'rating_desc') return b.rating - a.rating;
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return b.rating - a.rating;
      });
  }, [listings, filters]);

  const toggleAmenity = (amenity: string) => {
    const exists = filters.amenities.includes(amenity);
    onUpdateFilters({
      amenities: exists
        ? filters.amenities.filter((a) => a !== amenity)
        : [...filters.amenities, amenity],
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-blue-100/80">
        <div>
          <h1 className="font-display font-extrabold text-[28px] sm:text-[34px] text-[#141B34] tracking-[-0.02em]">
            {filters.city && filters.city !== 'All Cities'
              ? `PG Accommodations in ${filters.city}`
              : 'Explore Verified PGs Across India'}
          </h1>
          <p className="mt-1 text-sm sm:text-[15px] text-slate-600 tabular-nums">
            Showing {filteredListings.length} of {listings.length} verified stays
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-full px-3.5 py-2">
            <SlidersHorizontal className="w-4 h-4 text-slate-500" />
            <select
              value={filters.sortBy}
              onChange={(e) =>
                onUpdateFilters({ sortBy: e.target.value as SearchFilters['sortBy'] })
              }
              aria-label="Sort PGs"
              className="text-sm font-medium text-[#141B34] bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Rent: Low to High</option>
              <option value="price_desc">Rent: High to Low</option>
              <option value="rating_desc">Highest Rated</option>
            </select>
          </div>

          <button
            type="button"
            onClick={onOpenListPGModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#2463F5] hover:bg-[#1A53DB] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer shadow-sm shadow-blue-500/20"
          >
            <PlusCircle className="w-4 h-4" />
            <span>List Your PG</span>
          </button>
        </div>
      </div>

      {/* Main Split: Filter Sidebar + Listings Grid */}
      <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Filter Sidebar */}
        <aside className="lg:col-span-3 bg-white rounded-2xl p-5 pghub-card-shadow border border-slate-100 space-y-6 lg:sticky lg:top-[88px]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[#141B34] font-display font-bold text-base">
              <Filter className="w-4 h-4 text-[#2463F5]" />
              <span>Filter Stays</span>
            </div>
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2463F5] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          {/* Search Locality / PG Name */}
          <div>
            <label htmlFor="explore-search" className="block text-xs font-semibold text-slate-600 mb-2">
              Locality or PG Name
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="explore-search"
                type="text"
                value={filters.query}
                onChange={(e) => onUpdateFilters({ query: e.target.value })}
                placeholder="e.g. GTBIT, Hari Nagar, Sector 62"
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[#F8FAFF] border border-slate-200 text-sm text-[#141B34] placeholder:text-slate-400 focus:outline-none focus:border-[#2463F5] focus:bg-white transition-colors"
              />
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() =>
                  onUpdateFilters({
                    city: 'Delhi',
                    query: filters.query.toLowerCase() === 'gtbit' ? '' : 'GTBIT',
                  })
                }
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  filters.query.toLowerCase() === 'gtbit'
                    ? 'bg-[#2463F5] text-white'
                    : 'bg-blue-50 text-[#2463F5] hover:bg-blue-100'
                }`}
              >
                Near GTBIT, Hari Nagar
              </button>
            </div>
          </div>

          {/* City Selector */}
          <div>
            <p className="text-xs font-semibold text-slate-600 mb-2">City</p>
            <div className="flex flex-wrap gap-1.5">
              {cities.map((city) => {
                const active =
                  (city === 'All Cities' && (!filters.city || filters.city === 'All Cities')) ||
                  filters.city.toLowerCase() === city.toLowerCase();
                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() => onUpdateFilters({ city: city === 'All Cities' ? '' : city })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#2463F5] text-white'
                        : 'bg-[#F4F7FE] text-slate-700 hover:bg-blue-100/70'
                    }`}
                  >
                    {city}
                  </button>
                );
              })}
            </div>
          </div>

          {/* PG Type */}
          <div>
            <p className="text-xs font-semibold text-slate-600 mb-2">PG Type</p>
            <div className="grid grid-cols-2 gap-2">
              {PG_TYPES.map((type) => {
                const active = filters.pgType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => onUpdateFilters({ pgType: type })}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-blue-50 border-[#2463F5] text-[#2463F5]'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Monthly Rent Range */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-slate-600">Monthly Rent (INR)</p>
              <span className="text-xs font-bold text-[#2463F5] tabular-nums">
                {formatINR(filters.minRent)} – {formatINR(filters.maxRent)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="min-rent" className="sr-only">
                  Minimum Rent
                </label>
                <input
                  id="min-rent"
                  type="number"
                  min={2000}
                  max={50000}
                  step={500}
                  value={filters.minRent}
                  onChange={(e) =>
                    onUpdateFilters({ minRent: Math.max(0, Number(e.target.value) || 0) })
                  }
                  placeholder="Min ₹"
                  className="w-full px-3 py-2 rounded-xl bg-[#F8FAFF] border border-slate-200 text-sm text-[#141B34] tabular-nums focus:outline-none focus:border-[#2463F5]"
                />
              </div>
              <div>
                <label htmlFor="max-rent" className="sr-only">
                  Maximum Rent
                </label>
                <input
                  id="max-rent"
                  type="number"
                  min={3000}
                  max={100000}
                  step={500}
                  value={filters.maxRent}
                  onChange={(e) =>
                    onUpdateFilters({ maxRent: Math.max(2000, Number(e.target.value) || 25000) })
                  }
                  placeholder="Max ₹"
                  className="w-full px-3 py-2 rounded-xl bg-[#F8FAFF] border border-slate-200 text-sm text-[#141B34] tabular-nums focus:outline-none focus:border-[#2463F5]"
                />
              </div>
            </div>
            <input
              type="range"
              min={5000}
              max={25000}
              step={500}
              value={Math.min(filters.maxRent, 25000)}
              onChange={(e) => onUpdateFilters({ maxRent: Number(e.target.value) })}
              aria-label="Maximum Monthly Rent Slider"
              className="w-full mt-3 accent-[#2463F5] cursor-pointer"
            />
          </div>

          {/* Amenities Checkboxes */}
          <div>
            <p className="text-xs font-semibold text-slate-600 mb-2.5">Amenities</p>
            <div className="grid grid-cols-2 gap-2">
              {ALL_AMENITIES.map((amenity) => {
                const checked = filters.amenities.includes(amenity);
                return (
                  <label
                    key={amenity}
                    className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAmenity(amenity)}
                      className="w-4 h-4 rounded border-slate-300 text-[#2463F5] focus:ring-[#2463F5] cursor-pointer"
                    />
                    <span className="truncate">{amenity}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Results Grid */}
        <div className="lg:col-span-9">
          {loading && listings.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="bg-white rounded-[20px] p-3 border border-slate-100 animate-pulse"
                >
                  <div className="h-48 rounded-[14px] bg-slate-200/80" />
                  <div className="mt-4 space-y-2.5 px-1">
                    <div className="h-4 w-2/3 bg-slate-200 rounded" />
                    <div className="h-3 w-1/2 bg-slate-100 rounded" />
                    <div className="h-8 w-full bg-slate-100 rounded-full mt-4" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredListings.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 pghub-card-shadow border border-slate-100 text-center">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#2463F5] flex items-center justify-center mx-auto mb-4">
                <Search className="w-6 h-6" />
              </div>
              <h2 className="font-display font-bold text-xl text-[#141B34]">
                No PGs match your current filters
              </h2>
              <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
                Try increasing your monthly rent budget, clearing an amenity filter, or searching another nearby locality.
              </p>
              <button
                type="button"
                onClick={onResetFilters}
                className="mt-5 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#2463F5] text-white text-sm font-semibold hover:bg-[#1A53DB] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredListings.map((pg) => (
                <PGCard
                  key={pg.id}
                  listing={pg}
                  isFavorite={Boolean(favorites[pg.id])}
                  onToggleFavorite={onToggleFavorite}
                  onViewDetails={onViewDetails}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
