import React, { useState } from 'react';
import {
  Heart,
  LogOut,
  Menu,
  PlusCircle,
  User as UserIcon,
  X,
} from 'lucide-react';
import { PageRoute } from '../types';
import { useFirebase } from '../context/FirebaseContext';
import { PGHubLogo } from './PGHubLogo';

interface NavbarProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  onOpenAuthModal: () => void;
  onOpenListPGModal: () => void;
}

const NAV_LINKS: { id: PageRoute; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'explore', label: 'Explore' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onNavigate,
  onOpenAuthModal,
  onOpenListPGModal,
}) => {
  const { user, userProfile, favorites, signOut } = useFirebase();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const favCount = Object.keys(favorites).length;

  const handleNav = (page: PageRoute) => {
    setMobileOpen(false);
    setAccountMenuOpen(false);
    onNavigate(page);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/92 backdrop-blur-md border-b border-blue-100/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Brand Logo */}
        <PGHubLogo onClick={() => handleNav('home')} />

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav className="hidden md:flex items-center gap-8" aria-label="Primary Navigation">
          {NAV_LINKS.map((link) => {
            const isActive =
              currentPage === link.id || (link.id === 'explore' && currentPage === 'details');
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNav(link.id)}
                className={`relative py-1.5 text-[15px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2463F5] rounded ${
                  isActive ? 'text-[#2463F5] font-semibold' : 'text-[#334155] hover:text-[#2463F5]'
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-[2.5px] rounded-full bg-[#2463F5]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Wishlist & Primary Auth Action */}
        <div className="hidden md:flex items-center gap-3.5 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('wishlist')}
            aria-label="Open Wishlist"
            className={`relative w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2463F5] ${
              currentPage === 'wishlist'
                ? 'bg-blue-50 text-[#2463F5]'
                : 'text-[#141B34] hover:bg-blue-50 hover:text-[#2463F5]'
            }`}
          >
            <Heart
              className={`w-5 h-5 ${
                currentPage === 'wishlist' || favCount > 0 ? 'fill-rose-500 text-rose-500' : ''
              }`}
            />
            {favCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#2463F5] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {favCount}
              </span>
            )}
          </button>

          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((o) => !o)}
                className="inline-flex items-center gap-2.5 pl-1.5 pr-4 py-1.5 rounded-full bg-[#2463F5] hover:bg-[#1A53DB] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm shadow-blue-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2463F5]"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={userProfile?.displayName || 'Account'}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-full object-cover border border-white/40"
                  />
                ) : (
                  <span className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold">
                    {(userProfile?.displayName || user.email || 'U').slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="max-w-[120px] truncate">
                  {userProfile?.displayName?.split(' ')[0] || 'Account'}
                </span>
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl p-2 pghub-card-shadow border border-slate-100 z-50">
                  <div className="px-3 py-2 border-b border-slate-100 mb-1">
                    <p className="text-sm font-bold text-[#141B34] truncate">
                      {userProfile?.displayName || user.displayName}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleNav('wishlist')}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-700 hover:bg-blue-50 hover:text-[#2463F5] transition-colors cursor-pointer"
                  >
                    <Heart className="w-4 h-4" />
                    <span>Saved PGs &amp; Inquiries</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      onOpenListPGModal();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-700 hover:bg-blue-50 hover:text-[#2463F5] transition-colors cursor-pointer"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>List Your PG</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('auth')}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-700 hover:bg-blue-50 hover:text-[#2463F5] transition-colors cursor-pointer"
                  >
                    <UserIcon className="w-4 h-4" />
                    <span>Profile Settings</span>
                  </button>
                  <div className="border-t border-slate-100 mt-1 pt-1">
                    <button
                      type="button"
                      onClick={async () => {
                        setAccountMenuOpen(false);
                        await signOut();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#2463F5] hover:bg-[#1A53DB] text-white text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer shadow-sm shadow-blue-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2463F5]"
            >
              <UserIcon className="w-4 h-4" />
              <span>Login / Sign Up</span>
            </button>
          )}
        </div>

        {/* Mobile menu trigger */}
        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            onClick={() => handleNav('wishlist')}
            aria-label="Wishlist"
            className="relative w-10 h-10 rounded-full flex items-center justify-center text-[#141B34] hover:bg-blue-50 cursor-pointer"
          >
            <Heart className={`w-5 h-5 ${favCount > 0 ? 'fill-rose-500 text-rose-500' : ''}`} />
            {favCount > 0 && (
              <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-[#2463F5] text-white text-[10px] font-bold flex items-center justify-center">
                {favCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#141B34] hover:bg-blue-50 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 px-4 pt-3 pb-5 space-y-1 shadow-lg">
          {NAV_LINKS.map((link) => {
            const isActive = currentPage === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNav(link.id)}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  isActive ? 'bg-blue-50 text-[#2463F5] font-semibold' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {link.label}
              </button>
            );
          })}
          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenListPGModal();
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-full border border-[#2463F5] text-[#2463F5] text-sm font-semibold"
                >
                  <PlusCircle className="w-4 h-4" />
                  List Your PG
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('auth')}
                  className="w-full py-2.5 rounded-full bg-slate-100 text-[#141B34] text-sm font-semibold"
                >
                  Profile ({userProfile?.displayName?.split(' ')[0] || 'Account'})
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    setMobileOpen(false);
                    await signOut();
                  }}
                  className="w-full py-2.5 rounded-full bg-rose-50 text-rose-600 text-sm font-semibold"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuthModal();
                }}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-full bg-[#2463F5] text-white text-sm font-semibold"
              >
                <UserIcon className="w-4 h-4" />
                Login / Sign Up
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
