import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FirebaseProvider, useFirebase } from './context/FirebaseContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { ListPGModal } from './components/ListPGModal';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { PGDetailsPage } from './pages/PGDetailsPage';
import { WishlistPage } from './pages/WishlistPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { ProfileAuthPage } from './pages/ProfileAuthPage';
import { LegalHelpPage } from './pages/LegalHelpPage';
import { PageRoute, PGFilterType, PGListing, SearchFilters } from './types';

const DEFAULT_FILTERS: SearchFilters = {
  query: '',
  city: '',
  pgType: 'Any Type',
  minRent: 4000,
  maxRent: 25000,
  amenities: [],
  sortBy: 'featured',
};

function PGHubShell() {
  const { listings, listingsLoading, favorites, toggleFavorite } = useFirebase();
  const [currentPage, setCurrentPage] = useState<PageRoute>('home');
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [filters, setFilters] = useState<SearchFilters>(DEFAULT_FILTERS);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [listPGModalOpen, setListPGModalOpen] = useState(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'info'; text: string } | null>(null);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const showToast = (text: string, type: 'success' | 'info' = 'success') => {
    setToast({ text, type });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3400);
  };

  const navigate = (page: PageRoute) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleHeroSearch = (queryText: string, pgType: PGFilterType) => {
    const knownCities = ['Delhi', 'Noida', 'Gurgaon', 'Bangalore', 'Mumbai'];
    const matchedCity = knownCities.find(
      (c) => c.toLowerCase() === queryText.trim().toLowerCase()
    );
    setFilters({
      ...DEFAULT_FILTERS,
      city: matchedCity || '',
      query: matchedCity ? '' : queryText,
      pgType,
    });
    navigate('explore');
  };

  const handleSelectCity = (city: string) => {
    setFilters({
      ...DEFAULT_FILTERS,
      city,
    });
    navigate('explore');
  };

  const handleViewAllCities = () => {
    setFilters(DEFAULT_FILTERS);
    navigate('explore');
  };

  const handleViewDetails = (listing: PGListing) => {
    setSelectedListingId(listing.id);
    navigate('details');
  };

  const handleToggleFavorite = async (listing: PGListing) => {
    const result = await toggleFavorite(listing);
    if (result === 'auth-required') {
      setAuthModalOpen(true);
      showToast('Sign in with Google to save PGs to your wishlist.', 'info');
    } else if (result === 'added') {
      showToast(`Saved ${listing.name} to your wishlist.`, 'success');
    } else {
      showToast(`Removed ${listing.name} from your wishlist.`, 'info');
    }
  };

  const selectedListing = useMemo(
    () => listings.find((l) => l.id === selectedListingId) || listings[0] || null,
    [listings, selectedListingId]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFF] text-[#141B34]">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <Navbar
        currentPage={currentPage}
        onNavigate={navigate}
        onOpenAuthModal={() => setAuthModalOpen(true)}
        onOpenListPGModal={() => setListPGModalOpen(true)}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            listings={listings}
            favorites={favorites}
            onSearch={handleHeroSearch}
            onSelectCity={handleSelectCity}
            onViewAllCities={handleViewAllCities}
            onViewDetails={handleViewDetails}
            onToggleFavorite={handleToggleFavorite}
          />
        )}

        {currentPage === 'explore' && (
          <ExplorePage
            listings={listings}
            loading={listingsLoading}
            filters={filters}
            favorites={favorites}
            onUpdateFilters={(next) => setFilters((prev) => ({ ...prev, ...next }))}
            onResetFilters={() => setFilters(DEFAULT_FILTERS)}
            onToggleFavorite={handleToggleFavorite}
            onViewDetails={handleViewDetails}
            onOpenListPGModal={() => setListPGModalOpen(true)}
          />
        )}

        {currentPage === 'details' && selectedListing && (
          <PGDetailsPage
            listing={selectedListing}
            isFavorite={Boolean(favorites[selectedListing.id])}
            onBack={() => navigate('explore')}
            onToggleFavorite={handleToggleFavorite}
            onRequireAuth={() => setAuthModalOpen(true)}
            onDeleted={() => {
              showToast('PG listing deleted.', 'info');
              navigate('explore');
            }}
          />
        )}

        {currentPage === 'wishlist' && (
          <WishlistPage
            onExplore={() => navigate('explore')}
            onViewDetails={handleViewDetails}
            onToggleFavorite={handleToggleFavorite}
            onOpenAuthModal={() => setAuthModalOpen(true)}
          />
        )}

        {currentPage === 'about' && (
          <AboutPage
            onExplore={() => navigate('explore')}
            onContact={() => navigate('contact')}
          />
        )}

        {currentPage === 'contact' && (
          <ContactPage onRequireAuth={() => setAuthModalOpen(true)} />
        )}

        {currentPage === 'auth' && (
          <ProfileAuthPage
            onOpenAuthModal={() => setAuthModalOpen(true)}
            onOpenListPGModal={() => setListPGModalOpen(true)}
          />
        )}

        {(currentPage === 'terms' || currentPage === 'privacy' || currentPage === 'help') && (
          <LegalHelpPage section={currentPage} onBack={() => navigate('home')} />
        )}
      </main>

      <Footer onNavigate={navigate} />

      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />

      <ListPGModal
        isOpen={listPGModalOpen}
        onClose={() => setListPGModalOpen(false)}
        onRequireAuth={() => setAuthModalOpen(true)}
        onCreated={(id) => {
          setSelectedListingId(id);
          navigate('details');
          showToast('Your PG listing is now live on PGHub!', 'success');
        }}
      />

      {/* Clean non-intrusive toast feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-[#141B34] text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3"
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400 shrink-0" />
          ) : (
            <Info className="w-4.5 h-4.5 text-blue-300 shrink-0" />
          )}
          <span className="text-xs sm:text-sm font-medium">{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss message"
            className="text-slate-400 hover:text-white ml-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <PGHubShell />
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
