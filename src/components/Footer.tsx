import React from 'react';
import { Instagram, Linkedin, Twitter, Youtube } from 'lucide-react';
import { PageRoute } from '../types';
import { PGHubLogo } from './PGHubLogo';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const footerLinks: { label: string; page: PageRoute }[] = [
    { label: 'About', page: 'about' },
    { label: 'Terms', page: 'terms' },
    { label: 'Privacy', page: 'privacy' },
    { label: 'Help', page: 'help' },
  ];

  const socials = [
    { label: 'Instagram', href: 'https://instagram.com', icon: Instagram },
    { label: 'LinkedIn', href: 'https://linkedin.com', icon: Linkedin },
    { label: 'YouTube', href: 'https://youtube.com', icon: Youtube },
    { label: 'Twitter', href: 'https://x.com', icon: Twitter },
  ];

  return (
    <footer className="bg-white border-t border-blue-100/80 mt-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <PGHubLogo onClick={() => onNavigate('home')} size="sm" />

          <nav className="flex flex-wrap items-center justify-center gap-7" aria-label="Footer Navigation">
            {footerLinks.map((item) => (
              <button
                key={item.page}
                type="button"
                onClick={() => onNavigate(item.page)}
                className="text-sm font-medium text-slate-600 hover:text-[#2463F5] transition-colors cursor-pointer whitespace-nowrap"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {socials.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="w-9 h-9 rounded-full bg-[#F3F7FF] text-slate-600 hover:bg-[#2463F5] hover:text-white flex items-center justify-center transition-colors"
              >
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} PGHub India. All rights reserved.</p>
          <p>Verified PG Accommodations across Delhi NCR, Bangalore &amp; Mumbai.</p>
        </div>
      </div>
    </footer>
  );
};
