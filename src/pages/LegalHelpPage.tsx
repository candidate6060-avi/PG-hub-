import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface LegalHelpPageProps {
  section: 'terms' | 'privacy' | 'help';
  onBack: () => void;
}

export const LegalHelpPage: React.FC<LegalHelpPageProps> = ({ section, onBack }) => {
  const content = {
    terms: {
      title: 'Terms of Service',
      subtitle: 'Transparent guidelines for residents and PG hosts using PGHub.',
      items: [
        {
          heading: '1. Verified Listing Accuracy',
          body: 'PG owners publishing on PGHub agree to list accurate monthly rent, security deposit, occupancy sharing options, and amenities. Misleading listings are removed immediately upon verification review.',
        },
        {
          heading: '2. Zero Brokerage Commitment',
          body: 'PGHub connects students and working professionals directly with PG operators. Residents should never pay unauthorized brokerage fees for inquiries initiated through PGHub.',
        },
        {
          heading: '3. Tenant Visits & Agreements',
          body: 'Always inspect the room in person and review the written PG house rules, notice period, and deposit refund policy directly with the property host before transferring any advance amount.',
        },
        {
          heading: '4. Google Maps Features & Content',
          body: 'PGHub integrates Google Maps features and content to display property locations. Use of Google Maps features is subject to the current Google Maps/Google Earth Additional Terms of Service and Google Privacy Policy.',
        },
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      subtitle: 'How PGHub protects your account and contact details.',
      items: [
        {
          heading: '1. Isolated Contact Details',
          body: 'Your email address and phone number are stored in owner-only private Firestore documents and are never publicly browsable by other users.',
        },
        {
          heading: '2. Inquiry Data Usage',
          body: 'When you submit an inquiry on a PG listing, your contact details are used solely to facilitate your visit request and stay confirmation for that specific property.',
        },
        {
          heading: '3. Interactive Maps & Location Services',
          body: 'Property maps are powered by Google Maps Platform. Use of embedded maps is subject to the Google Privacy Policy (https://policies.google.com/privacy).',
        },
        {
          heading: '4. Full Account Control',
          body: 'You can update your preferred city and phone number anytime from Profile Settings, remove wishlisted PGs with a single click, or mark sent inquiries as closed.',
        },
      ],
    },
    help: {
      title: 'Help & Frequently Asked Questions',
      subtitle: 'Quick answers for finding and booking your next PG in India.',
      items: [
        {
          heading: 'How do I shortlist and compare PGs?',
          body: 'Sign in with Google and click the heart icon on any PG card. All shortlisted accommodations appear in your Wishlist page synced across devices.',
        },
        {
          heading: 'Are meals and WiFi included in the monthly rent?',
          body: 'Each PG card and Details page clearly lists included amenities such as AC, WiFi, and Meals. Check the specific PG’s Rules & Regulations section for electricity meter policies.',
        },
        {
          heading: 'How can a PG owner add their property?',
          body: 'Sign in with Google, open the Explore page or account menu, and click "List Your PG" to submit your property details, rent, amenities, and room photos.',
        },
      ],
    },
  }[section];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#2463F5] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Home</span>
      </button>

      <div className="bg-white rounded-[26px] p-7 sm:p-10 pghub-card-shadow border border-blue-100/80">
        <h1 className="font-display font-extrabold text-3xl text-[#141B34] tracking-[-0.02em]">
          {content.title}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600">{content.subtitle}</p>

        <div className="mt-8 space-y-6 divide-y divide-slate-100">
          {content.items.map((item) => (
            <div key={item.heading} className="pt-6 first:pt-0">
              <h2 className="font-display font-bold text-lg text-[#141B34]">{item.heading}</h2>
              <p className="mt-2 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
