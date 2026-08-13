import React from 'react';
import { Crown, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { Link } from 'react-router-dom';

export default function TierBadge() {
  const { isPremium } = useAuth();

  if (isPremium) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
        <Crown size={12} />
        Premium
      </span>
    );
  }

  return (
    <Link
      to="/pricing"
      className="inline-flex items-center gap-1 rounded-full bg-gray-200 px-2.5 py-1 text-xs font-semibold text-gray-700 transition hover:bg-brand-100 hover:text-brand-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-brand-900"
    >
      <Sparkles size={12} />
      Free — Upgrade
    </Link>
  );
}
