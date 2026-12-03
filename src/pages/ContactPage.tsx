import React, { useState } from 'react';
import { CheckCircle2, GraduationCap, Mail, Phone, Send } from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';

interface ContactPageProps {
  onRequireAuth: () => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onRequireAuth }) => {
  const { user, userProfile, submitContactMessage } = useFirebase();
  const [name, setName] = useState(userProfile?.displayName || user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!user) {
      onRequireAuth();
      return;
    }

    if (name.trim().length < 2 || subject.trim().length < 2 || message.trim().length < 5) {
      setError('Please complete all required fields before sending.');
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setSent(true);
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="max-w-2xl mb-10">
        <h1 className="font-display font-extrabold text-[30px] sm:text-[38px] text-[#141B34] tracking-[-0.025em]">
          Get in Touch with PGHub Support
        </h1>
        <p className="mt-2 text-[15px] sm:text-base text-slate-600">
          Need help shortlisting a safe PG near your college or office, or want to list your property? Our support team responds quickly across all 5 cities.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Support Details */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl p-6 pghub-card-shadow border border-slate-100 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#2463F5] flex items-center justify-center shrink-0">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-base text-[#141B34]">24/7 Student Helpline</h2>
              <p className="text-sm text-slate-600 mt-0.5 tabular-nums">+91 1800-202-7482 (Toll Free)</p>
              <p className="text-xs text-slate-500 mt-1">Available in English &amp; Hindi</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 pghub-card-shadow border border-slate-100 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-base text-[#141B34]">Email Support</h2>
              <p className="text-sm text-slate-600 mt-0.5">support@pghub.in</p>
              <p className="text-xs text-slate-500 mt-1">Average response time under 4 hours</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 pghub-card-shadow border border-slate-100 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-base text-[#141B34]">Website Maintained By</h2>
              <p className="text-sm font-medium text-slate-700 mt-0.5">
                Avideep Singh
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Third Year Student (B-Tech)
              </p>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7 bg-white rounded-[26px] p-6 sm:p-8 pghub-card-shadow border border-blue-100/80">
          {sent ? (
            <div className="py-10 text-center">
              <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h2 className="font-display font-bold text-2xl text-[#141B34]">Message Received</h2>
              <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
                Thank you for contacting PGHub. Your support request has been logged and a city advisor will get back to you shortly.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="mt-6 px-6 py-2.5 rounded-full bg-[#2463F5] text-white text-sm font-semibold hover:bg-[#1A53DB] cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-display font-bold text-xl text-[#141B34]">Send Us a Message</h2>

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-slate-600 mb-1">
                    Your Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Priya Mehta"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F8FAFF] border border-slate-200 text-sm focus:outline-none focus:border-[#2463F5] focus:bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-slate-600 mb-1">
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="priya@example.com"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F8FAFF] border border-slate-200 text-sm focus:outline-none focus:border-[#2463F5] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-xs font-semibold text-slate-600 mb-1">
                  Subject *
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  maxLength={140}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="PG recommendation near North Campus / Listing verification"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F8FAFF] border border-slate-200 text-sm focus:outline-none focus:border-[#2463F5] focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="contact-msg" className="block text-xs font-semibold text-slate-600 mb-1">
                  Message *
                </label>
                <textarea
                  id="contact-msg"
                  rows={5}
                  required
                  maxLength={1500}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your preferred city, budget, move-in date, or question..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F8FAFF] border border-slate-200 text-sm focus:outline-none focus:border-[#2463F5] focus:bg-white resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-[#2463F5] hover:bg-[#1A53DB] text-white text-sm font-semibold transition-colors cursor-pointer shadow-md shadow-blue-500/20 disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                <span>
                  {!user
                    ? 'Sign in with Google to Send Message'
                    : submitting
                      ? 'Sending...'
                      : 'Send Message'}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
