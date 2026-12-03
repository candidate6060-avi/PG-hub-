import React from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Headphones,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { PG_IMAGES } from '../data/seedListings';

interface AboutPageProps {
  onExplore: () => void;
  onContact: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onExplore, onContact }) => {
  const pillars = [
    {
      num: '01.',
      title: 'Physical Property Verification',
      text: 'Every PGHub residence is inspected for room hygiene, ventilation, reliable WiFi, kitchen cleanliness, and verified ownership records before going live.',
    },
    {
      num: '02.',
      title: 'Zero Brokerage & Transparent Rent',
      text: 'Compare exact monthly rent, security deposit, electricity terms, and meal inclusions upfront — connect directly with PG owners with zero middleman fees.',
    },
    {
      num: '03.',
      title: 'Safety-First Accommodation Standards',
      text: 'Dedicated Boys PG, Girls PG, and Co-living filters with biometric entry, CCTV coverage, and verified wardens so parents and residents stay worry-free.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-12">
      {/* Intro Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-6 space-y-5">
          <h1 className="font-display font-extrabold text-[30px] sm:text-[40px] text-[#141B34] leading-[1.12] tracking-[-0.025em] [text-wrap:balance]">
            Making Student &amp; Professional Relocation Across India Effortless
          </h1>
          <p className="text-[15px] sm:text-base text-slate-600 leading-relaxed">
            Moving to a new city for college, coaching, or your first job shouldn’t mean weeks of unverified brokers and misleading photos. PGHub connects students and working professionals directly with safe, comfortable, and budget-friendly Paying Guest accommodations across Delhi, Noida, Gurgaon, Bangalore, and Mumbai.
          </p>

          <div className="grid grid-cols-3 gap-4 pt-2">
            <div className="bg-white rounded-2xl p-4 pghub-card-shadow border border-blue-100/70">
              <div className="font-display font-extrabold text-2xl text-[#2463F5] tabular-nums">
                1,400+
              </div>
              <p className="text-xs font-medium text-slate-600 mt-1">Verified PG Properties</p>
            </div>
            <div className="bg-white rounded-2xl p-4 pghub-card-shadow border border-blue-100/70">
              <div className="font-display font-extrabold text-2xl text-[#2463F5] tabular-nums">
                5 Cities
              </div>
              <p className="text-xs font-medium text-slate-600 mt-1">Major Indian Hubs</p>
            </div>
            <div className="bg-white rounded-2xl p-4 pghub-card-shadow border border-blue-100/70">
              <div className="font-display font-extrabold text-2xl text-[#2463F5] tabular-nums">
                ₹0
              </div>
              <p className="text-xs font-medium text-slate-600 mt-1">Brokerage Charged</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onExplore}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#2463F5] hover:bg-[#1A53DB] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>Explore PGs</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onContact}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-slate-200 hover:border-[#2463F5] text-[#141B34] hover:text-[#2463F5] text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>Contact Our Team</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-[26px] overflow-hidden pghub-card-shadow border-4 border-white aspect-[4/3]">
            <img
              src={PG_IMAGES.colivingLounge}
              alt="Students relaxing and studying in a modern PGHub co-living lounge"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Three Editorial Pillars */}
      <section className="bg-white rounded-[28px] p-7 sm:p-10 pghub-card-shadow border border-blue-100/70">
        <div className="max-w-2xl mb-8">
          <h2 className="font-display font-extrabold text-2xl sm:text-[28px] text-[#141B34] tracking-[-0.02em]">
            How PGHub Sets a Higher Standard
          </h2>
          <p className="mt-2 text-sm sm:text-[15px] text-slate-600">
            Designed around the real priorities of Indian students, interns, and families.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {pillars.map((item) => (
            <div key={item.num} className="space-y-2.5">
              <span className="font-display font-extrabold text-lg text-[#2463F5]">
                {item.num}
              </span>
              <h3 className="font-display font-bold text-lg text-[#141B34]">{item.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why Students & Owners Trust Us */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-[#EEF4FF] to-[#E5EEFF] rounded-[24px] p-7 border border-blue-100">
          <div className="w-11 h-11 rounded-xl bg-white text-[#2463F5] flex items-center justify-center mb-4">
            <Users className="w-5 h-5" />
          </div>
          <h3 className="font-display font-bold text-xl text-[#141B34]">For Students &amp; Professionals</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#2463F5] shrink-0" />
              Search near metro stations, universities, and IT parks
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#2463F5] shrink-0" />
              Filter accurately by Boys PG, Girls PG, Co-living, budget, and meals
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#2463F5] shrink-0" />
              Save wishlists and message PG owners directly with one click
            </li>
          </ul>
        </div>

        <div className="bg-white rounded-[24px] p-7 pghub-card-shadow border border-slate-100">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#2463F5] flex items-center justify-center mb-4">
            <Building2 className="w-5 h-5" />
          </div>
          <h3 className="font-display font-bold text-xl text-[#141B34]">For Verified PG Owners</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
            <li className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              Publish your rooms with clear rent, rules, and amenity checklists
            </li>
            <li className="flex items-center gap-2">
              <Headphones className="w-4 h-4 text-violet-600 shrink-0" />
              Receive genuine move-in inquiries from verified Google-authenticated tenants
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#2463F5] shrink-0" />
              Manage your listings anytime with instant live updates
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
};
