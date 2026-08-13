import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Sparkles, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import Navbar from '../components/Navbar.jsx';

const FREE_FEATURES = ['Up to 15 notes', '1GB media storage', 'Markdown editor', 'Tags & folders', 'Instant search'];
const PREMIUM_FEATURES = [
  'Unlimited notes & storage',
  'AI Smart Assistant (summarize, enhance, flashcards)',
  'Interactive Knowledge Graph',
  'PDF / Markdown / HTML export',
  'Password-protected share links',
];

export default function Pricing() {
  const { isPremium, upgradeToPremium } = useAuth();
  const [loading, setLoading] = useState(null);
  const navigate = useNavigate();

  const handleUpgrade = async (plan) => {
    setLoading(plan);
    try {
      await upgradeToPremium(plan);
      navigate('/dashboard');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="mb-2 text-center text-2xl font-bold">Choose your plan</h1>
        <p className="mb-10 text-center text-sm text-gray-500">
          Sandbox checkout — no real payment is processed.
        </p>

        <div className="grid gap-6 sm:grid-cols-2">
          {/* Free */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
            <h2 className="text-lg font-semibold">Free</h2>
            <p className="mb-4 text-3xl font-bold">$0</p>
            <ul className="mb-6 space-y-2 text-sm text-gray-600 dark:text-gray-300">
              {FREE_FEATURES.map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check size={14} className="text-emerald-500" /> {f}
                </li>
              ))}
            </ul>
            <button
              disabled
              className="w-full rounded-lg border border-gray-200 py-2 text-sm font-medium text-gray-400 dark:border-gray-700"
            >
              {isPremium ? 'Downgrade not needed' : 'Current Plan'}
            </button>
          </div>

          {/* Premium */}
          <div className="rounded-2xl border-2 border-brand-500 bg-white p-6 shadow-md dark:bg-gray-900">
            <div className="mb-1 flex items-center gap-1.5 text-lg font-semibold text-brand-600">
              <Sparkles size={18} /> Premium
            </div>
            <p className="mb-4 text-3xl font-bold">
              $9<span className="text-base font-normal text-gray-400">/mo</span>
            </p>
            <ul className="mb-6 space-y-2 text-sm text-gray-600 dark:text-gray-300">
              {PREMIUM_FEATURES.map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check size={14} className="text-emerald-500" /> {f}
                </li>
              ))}
            </ul>
            {isPremium ? (
              <button disabled className="w-full rounded-lg bg-emerald-100 py-2 text-sm font-medium text-emerald-700">
                You're on Premium
              </button>
            ) : (
              <div className="space-y-2">
                <button
                  onClick={() => handleUpgrade('monthly')}
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 py-2 text-sm font-medium text-white transition hover:bg-brand-700 disabled:opacity-60"
                >
                  {loading === 'monthly' && <Loader2 size={14} className="animate-spin" />}
                  Upgrade Monthly
                </button>
                <button
                  onClick={() => handleUpgrade('yearly')}
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-brand-500 py-2 text-sm font-medium text-brand-600 transition hover:bg-brand-50 disabled:opacity-60"
                >
                  {loading === 'yearly' && <Loader2 size={14} className="animate-spin" />}
                  Upgrade Yearly (save 20%)
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
