import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BedDouble,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Home as HomeIcon,
  MapPin,
  Search,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { formatINR, HERO_STUDENT_IMAGE, POPULAR_CITIES } from '../data/seedListings';
import { PGFilterType, PGListing } from '../types';
import { PGCard } from '../components/PGCard';

interface HomePageProps {
  listings: PGListing[];
  favorites: Record<string, unknown>;
  onSearch: (query: string, pgType: PGFilterType) => void;
  onSelectCity: (city: string) => void;
  onViewAllCities: () => void;
  onViewDetails: (listing: PGListing) => void;
  onToggleFavorite: (listing: PGListing) => void;
}

const TRUST_BENEFITS = [
  {
    title: 'Verified Listings',
    subtitle: 'Only trusted PGs',
    icon: ShieldCheck,
    iconBg: 'bg-blue-50',
    iconColor: 'text-[#2463F5]',
  },
  {
    title: 'Safe & Secure',
    subtitle: 'Your safety first',
    icon: HomeIcon,
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-500',
  },
  {
    title: 'Budget Friendly',
    subtitle: 'Find within your budget',
    icon: Wallet,
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-500',
  },
  {
    title: '24/7 Support',
    subtitle: "We're here to help",
    icon: Headphones,
    iconBg: 'bg-violet-50',
    iconColor: 'text-violet-500',
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  listings,
  favorites,
  onSearch,
  onSelectCity,
  onViewAllCities,
  onViewDetails,
  onToggleFavorite,
}) => {
  const [searchText, setSearchText] = useState('');
  const [pgType, setPgType] = useState<PGFilterType>('Any Type');
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [failedCityImages, setFailedCityImages] = useState<Record<string, boolean>>({});

  // Live per-city PG count and lowest rent computed from active listings
  const cityStats = useMemo(() => {
    const stats: Record<string, { count: number; minRent: number }> = {};
    listings.forEach((item) => {
      const key = item.city.toLowerCase();
      if (!stats[key]) {
        stats[key] = { count: 0, minRent: item.monthlyRent };
      }
      stats[key].count += 1;
      if (item.monthlyRent > 0 && item.monthlyRent < stats[key].minRent) {
        stats[key].minRent = item.monthlyRent;
      }
    });
    return stats;
  }, [listings]);

  // Featured listings prioritized so Dream PG, Comfort Stay, Happy Home PG appear first
  const featuredListings = useMemo(() => {
    const featured = listings.filter((item) => item.featured);
    return featured.length >= 3 ? featured : listings;
  }, [listings]);

  const maxStart = Math.max(0, featuredListings.length - 3);
  const safeIndex = Math.min(carouselIndex, maxStart);
  const visibleFeatured = featuredListings.slice(safeIndex, safeIndex + 3);

  const handleHeroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchText.trim(), pgType);
  };

  return (
    <div className="overflow-x-clip">
      {/* ================================================================= */}
      {/* HERO SECTION + FLOATING TRUST BAR                                 */}
      {/* ================================================================= */}
      <section className="relative pghub-hero-bg pt-8 pb-10 lg:pt-12 lg:pb-14">
        {/* Decorative light-blue skyline silhouette & organic pastel waves */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute -top-24 left-1/4 w-[520px] h-[520px] rounded-full bg-[#DCEBFF]/50 blur-3xl" />
          <div className="absolute top-6 right-[-80px] w-[480px] h-[480px] rounded-full bg-[#E5E9FF]/55 blur-3xl" />
          {/* Subtle architectural skyline silhouette behind left hero column */}
          <svg
            viewBox="0 0 900 180"
            fill="none"
            className="absolute bottom-14 left-0 w-[640px] max-w-full opacity-[0.22] text-[#9BBDF9]"
          >
            <path
              d="M0 180V120H32V92H58V120H82V74H116V120H142V104H174V120H210V62H248V120H278V86H312V120H352V46H376V28H392V46H412V120H454V82H492V120H530V68H568V120H618V96H660V180H0Z"
              fill="currentColor"
            />
          </svg>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* LEFT COLUMN: Headline, Subtitle, Search Bar */}
            <div className="lg:col-span-7 z-10">
              <h1 className="font-display font-extrabold text-[#141B34] text-[2.35rem] sm:text-[3.1rem] lg:text-[3.65rem] leading-[1.09] tracking-[-0.025em] [text-wrap:balance]">
                Find Your Perfect
                <br />
                PG in{' '}
                <span className="relative inline-block bg-gradient-to-r from-[#2463F5] via-[#2B6FF9] to-[#4A84FF] bg-clip-text text-transparent">
                  India
                  <svg
                    viewBox="0 0 180 14"
                    fill="none"
                    className="absolute -bottom-1.5 left-0 w-full h-3 text-[#2463F5]"
                    aria-hidden="true"
                  >
                    <path
                      d="M3 10.5C46 3.5 124 2.5 177 8.5"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>

              <p className="mt-5 font-display font-bold text-[17px] sm:text-[19px] text-[#141B34] tracking-[-0.01em]">
                Safe <span className="text-[#2463F5] mx-1">&bull;</span> Comfortable{' '}
                <span className="text-[#2463F5] mx-1">&bull;</span> Affordable
              </p>

              <p className="mt-2.5 text-[15px] sm:text-[16px] text-[#52607A] max-w-lg leading-relaxed">
                Discover the best PG accommodations near your college, office or favorite location.
              </p>

              {/* Prominent Rounded Search Bar */}
              <form
                onSubmit={handleHeroSubmit}
                className="mt-7 bg-white rounded-3xl sm:rounded-full p-2 sm:p-2.5 pghub-search-shadow border border-blue-100/80 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-[600px]"
              >
                {/* City / Area input */}
                <div className="flex items-center gap-2.5 px-3.5 py-2 sm:py-1.5 flex-1 min-w-0">
                  <MapPin className="w-5 h-5 text-[#141B34] shrink-0" />
                  <input
                    type="text"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    list="pghub-city-suggestions"
                    placeholder="Enter City / Area"
                    aria-label="Enter City or Area"
                    className="w-full bg-transparent text-sm sm:text-[15px] text-[#141B34] placeholder:text-slate-400 focus:outline-none"
                  />
                  <datalist id="pghub-city-suggestions">
                    <option value="Delhi" />
                    <option value="Noida" />
                    <option value="Sector 62, Noida" />
                    <option value="Gurgaon" />
                    <option value="Bangalore" />
                    <option value="Koramangala, Bangalore" />
                    <option value="Mumbai" />
                  </datalist>
                </div>

                {/* Vertical divider */}
                <div className="hidden sm:block w-px h-7 bg-slate-200 shrink-0" />

                {/* PG Type Dropdown */}
                <div className="relative flex items-center gap-2 px-3.5 py-2 sm:py-1.5 sm:w-[164px] shrink-0">
                  <BedDouble className="w-4.5 h-4.5 text-[#141B34] shrink-0" />
                  <select
                    value={pgType}
                    onChange={(e) => setPgType(e.target.value as PGFilterType)}
                    aria-label="PG Type"
                    className="w-full appearance-none bg-transparent pr-5 text-sm sm:text-[15px] font-medium text-[#141B34] focus:outline-none cursor-pointer"
                  >
                    <option value="Any Type">Any Type</option>
                    <option value="Boys PG">Boys PG</option>
                    <option value="Girls PG">Girls PG</option>
                    <option value="Co-living">Co-living</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-500 pointer-events-none absolute right-3" />
                </div>

                {/* Search Button */}
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#2463F5] to-[#1D54E0] hover:from-[#1A53DB] hover:to-[#1746C2] text-white text-sm sm:text-[15px] font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer shadow-md shadow-blue-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2463F5]"
                >
                  <Search className="w-4 h-4" />
                  <span>Search</span>
                </button>
              </form>
            </div>

            {/* RIGHT COLUMN: Student Lifestyle Photograph + Handwritten Callout */}
            <div className="lg:col-span-5 relative flex justify-center lg:justify-end">
              {/* Soft lavender-blue organic backdrop */}
              <div
                className="pointer-events-none absolute -inset-3 sm:-inset-5 rounded-[44px] bg-gradient-to-br from-[#EDE9FE]/80 via-[#E0ECFF]/80 to-[#D6E6FF]/70 -rotate-2"
                aria-hidden="true"
              />

              {/* Decorative blue sketch bursts (matches reference image) */}
              <svg
                viewBox="0 0 48 48"
                fill="none"
                className="pointer-events-none hidden sm:block absolute -top-4 right-2 w-10 h-10 text-[#2463F5] z-20"
                aria-hidden="true"
              >
                <path d="M16 14L22 5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                <path d="M25 19L35 13" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                <path d="M29 29L40 28" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
              <svg
                viewBox="0 0 42 42"
                fill="none"
                className="pointer-events-none hidden sm:block absolute bottom-6 -left-6 w-9 h-9 text-[#2463F5] z-20"
                aria-hidden="true"
              >
                <path d="M28 10L19 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                <path d="M24 22L12 24" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                <path d="M28 31L18 35" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              </svg>

              {/* Main Student Photo Frame */}
              <div className="relative w-full max-w-[520px] aspect-[4/3] rounded-[30px] overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-100 pghub-card-shadow border-4 border-white z-10">
                {!heroImgFailed ? (
                  <img
                    src={HERO_STUDENT_IMAGE}
                    alt="Happy Indian student relaxing comfortably in a modern PG bedroom with smartphone"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#EAF2FF] to-[#EEF2FF]">
                    <HomeIcon className="w-12 h-12 text-[#2463F5] mb-3" />
                    <p className="font-display font-bold text-[#141B34]">Modern Verified PG Living</p>
                  </div>
                )}

                {/* Soft top-left legibility wash for handwritten script */}
                <div
                  className="pointer-events-none absolute top-0 left-0 w-56 h-36 bg-gradient-to-br from-white/85 via-white/55 to-transparent"
                  aria-hidden="true"
                />

                {/* Handwritten Callout: "Better Stay. Brighter Future." */}
                <div className="absolute top-3.5 left-4 sm:top-4 sm:left-5 -rotate-6 select-none pointer-events-none">
                  <p className="font-script text-[22px] sm:text-[26px] font-semibold leading-[1.08] text-[#141B34] drop-shadow-xs">
                    Better Stay.
                    <br />
                    Brighter Future.
                  </p>
                  <svg
                    viewBox="0 0 130 12"
                    fill="none"
                    className="w-28 h-3 text-[#2463F5] mt-0.5"
                    aria-hidden="true"
                  >
                    <path
                      d="M3 9C36 3.5 84 2.5 127 5.5"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* =============================================================== */}
          {/* TRUST & BENEFITS HORIZONTAL STRIP                               */}
          {/* =============================================================== */}
          <div className="mt-10 lg:mt-12 bg-white rounded-2xl sm:rounded-[22px] pghub-card-shadow border border-blue-100/70 px-4 py-4 sm:px-6 sm:py-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-slate-100">
              {TRUST_BENEFITS.map(({ title, subtitle, icon: Icon, iconBg, iconColor }) => (
                <div
                  key={title}
                  className="flex items-center gap-3.5 py-3 sm:py-2.5 lg:px-5 first:lg:pl-2 last:lg:pr-2 rounded-xl hover:bg-[#F7FAFF] transition-colors duration-150"
                >
                  <div
                    className={`w-11 h-11 rounded-xl ${iconBg} ${iconColor} flex items-center justify-center shrink-0`}
                  >
                    <Icon className="w-5.5 h-5.5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display font-bold text-[15px] text-[#141B34] leading-snug">
                      {title}
                    </h2>
                    <p className="text-[13px] text-slate-500 leading-snug">{subtitle}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* POPULAR CITIES SECTION                                            */}
      {/* ================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-6">
        <div className="flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-8">
          {/* Left Header */}
          <div className="lg:w-[220px] shrink-0 flex flex-row lg:flex-col items-end lg:items-start justify-between gap-3">
            <div>
              <h2 className="font-display font-extrabold text-[26px] sm:text-[28px] text-[#141B34] tracking-[-0.02em] leading-tight">
                Popular Cities
              </h2>
              <p className="mt-1.5 text-sm text-[#52607A] leading-relaxed">
                Explore PGs in top cities across India
              </p>
            </div>
            <button
              type="button"
              onClick={onViewAllCities}
              className="lg:hidden inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#2463F5]/40 bg-white text-[#2463F5] text-xs font-semibold hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>View All Cities</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 5 City Cards Grid */}
          <div className="flex-1 min-w-0">
            <div className="hidden lg:flex justify-end mb-3">
              <button
                type="button"
                onClick={onViewAllCities}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full border border-[#2463F5]/35 bg-white text-[#2463F5] text-sm font-semibold hover:bg-blue-50 hover:border-[#2463F5] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2463F5]"
              >
                <span>View All Cities</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {POPULAR_CITIES.map((city) => {
                const liveStat = cityStats[city.name.toLowerCase()];
                const liveCount = liveStat?.count ?? 0;
                const minRent = liveStat?.minRent ?? city.startingRent;
                const imgFailed = Boolean(failedCityImages[city.name]);

                return (
                  <button
                    key={city.name}
                    type="button"
                    onClick={() => onSelectCity(city.name)}
                    aria-label={`Explore PGs in ${city.name}`}
                    className="group bg-white rounded-2xl overflow-hidden pghub-card-shadow border border-slate-100/90 hover:pghub-card-shadow-hover hover:-translate-y-1.5 active:scale-[0.98] transition-all duration-200 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2463F5] flex flex-col"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-[#DCEBFF] to-[#EEF2FF]">
                      {!imgFailed ? (
                        <img
                          src={city.imageUrl}
                          alt={`${city.name} cityscape — ${city.landmark}`}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedCityImages((prev) => ({ ...prev, [city.name]: true }))
                          }
                          className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-110"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-[#2463F5]/70 p-3 text-center">
                          <MapPin className="w-7 h-7 mb-1.5" />
                          <span className="text-xs font-semibold text-[#141B34]">{city.landmark}</span>
                        </div>
                      )}

                      {/* Measured bottom contrast scrim for photographic legibility */}
                      <div
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D162F]/80 via-[#0D162F]/20 to-transparent opacity-85 group-hover:opacity-95 transition-opacity duration-200"
                        aria-hidden="true"
                      />

                      <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2 text-white">
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-white/85 truncate leading-tight">
                            {city.landmark}
                          </p>
                          <p className="text-xs font-semibold text-white tabular-nums mt-0.5">
                            {liveCount > 0 ? `${liveCount} Verified Stays` : city.pgCountLabel}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="px-3.5 py-3 flex items-center justify-between gap-2 bg-white flex-1">
                      <div className="min-w-0">
                        <span className="block font-display font-bold text-[15px] text-[#141B34] group-hover:text-[#2463F5] transition-colors truncate">
                          {city.name}
                        </span>
                        <span className="block text-[11px] font-medium text-slate-500 tabular-nums mt-0.5 truncate">
                          From {formatINR(minRent)}/mo
                        </span>
                      </div>
                      <span className="w-7 h-7 rounded-full bg-[#EEF4FF] text-[#2463F5] group-hover:bg-[#2463F5] group-hover:text-white flex items-center justify-center transition-all duration-200 shrink-0">
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* FEATURED PGS SECTION                                              */}
      {/* ================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8">
        <div className="flex flex-col lg:flex-row lg:items-start gap-6 lg:gap-8">
          {/* Left Header */}
          <div className="lg:w-[220px] shrink-0 flex items-end lg:items-start justify-between lg:flex-col gap-3 lg:pt-2">
            <div>
              <h2 className="font-display font-extrabold text-[26px] sm:text-[28px] text-[#141B34] tracking-[-0.02em] leading-tight">
                Featured PGs
              </h2>
              <p className="mt-1.5 text-sm text-[#52607A] leading-relaxed">
                Check out some of our top picks
              </p>
            </div>

            {/* Mobile Carousel Arrows */}
            <div className="flex lg:hidden items-center gap-2">
              <button
                type="button"
                onClick={() => setCarouselIndex((i) => Math.max(0, i - 1))}
                disabled={safeIndex === 0}
                aria-label="Previous Featured PGs"
                className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-[#141B34] hover:border-[#2463F5] hover:text-[#2463F5] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCarouselIndex((i) => Math.min(maxStart, i + 1))}
                disabled={safeIndex >= maxStart}
                aria-label="Next Featured PGs"
                className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-[#141B34] hover:border-[#2463F5] hover:text-[#2463F5] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Featured PG Cards + Desktop Carousel Controls */}
          <div className="flex-1 min-w-0">
            <div className="hidden lg:flex justify-end items-center gap-2 mb-3">
              <button
                type="button"
                onClick={() => setCarouselIndex((i) => Math.max(0, i - 1))}
                disabled={safeIndex === 0}
                aria-label="Previous Featured PGs"
                className="w-9 h-9 rounded-full bg-white pghub-card-shadow border border-slate-100 flex items-center justify-center text-[#141B34] hover:bg-[#2463F5] hover:text-white disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-[#141B34] disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCarouselIndex((i) => Math.min(maxStart, i + 1))}
                disabled={safeIndex >= maxStart}
                aria-label="Next Featured PGs"
                className="w-9 h-9 rounded-full bg-white pghub-card-shadow border border-slate-100 flex items-center justify-center text-[#141B34] hover:bg-[#2463F5] hover:text-white disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-[#141B34] disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {visibleFeatured.map((pg) => (
                <PGCard
                  key={pg.id}
                  listing={pg}
                  isFavorite={Boolean(favorites[pg.id])}
                  onToggleFavorite={onToggleFavorite}
                  onViewDetails={onViewDetails}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* CALL-TO-ACTION BANNER                                             */}
      {/* ================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4">
        <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-r from-[#EBF3FF] via-[#DFECFF] to-[#D4E5FF] border border-blue-200/60 px-6 py-7 sm:px-10 sm:py-8">
          {/* Decorative soft circles */}
          <div
            className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-white/35 blur-2xl"
            aria-hidden="true"
          />
          <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
              {/* Line-art House with Heart Illustration (matches reference) */}
              <div className="w-20 h-16 shrink-0 flex items-center justify-center">
                <svg
                  viewBox="0 0 84 68"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-20 h-16"
                  aria-hidden="true"
                >
                  <path
                    d="M12 36L42 12L72 36"
                    stroke="#141B34"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M21 30V60H63V30"
                    stroke="#141B34"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M35 60V45H49V60"
                    stroke="#141B34"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Heart perched on right roof */}
                  <path
                    d="M61 16.5C61 13.8 64.5 12.6 66.2 15C67.9 12.6 71.4 13.8 71.4 16.5C71.4 19.6 66.2 22.8 66.2 22.8C66.2 22.8 61 19.6 61 16.5Z"
                    stroke="#141B34"
                    strokeWidth="2.3"
                    fill="#FFFFFF"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <div>
                <h2 className="font-display font-extrabold text-[22px] sm:text-[26px] text-[#141B34] tracking-[-0.02em]">
                  Ready to Find Your New Home?
                </h2>
                <p className="mt-1 text-sm sm:text-[15px] text-[#475569]">
                  Join thousands of students who found their perfect PG with PGHub.
                </p>
              </div>
            </div>

            <div className="relative flex items-center shrink-0">
              <button
                type="button"
                onClick={onViewAllCities}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#2463F5] to-[#1D54E0] hover:from-[#1A53DB] hover:to-[#1746C2] text-white text-[15px] font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer shadow-md shadow-blue-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2463F5]"
              >
                <span>Start Exploring</span>
                <ArrowRight className="w-4.5 h-4.5" />
              </button>
              <svg
                viewBox="0 0 28 36"
                fill="none"
                className="hidden sm:block w-6 h-8 text-[#2463F5] ml-1.5 -mt-6"
                aria-hidden="true"
              >
                <path d="M5 10L15 4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M8 18L22 16" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M9 26L19 29" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
