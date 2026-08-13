import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Moon, Sun, LogOut, NotebookPen } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import TierBadge from './TierBadge.jsx';

export default function Navbar() {
  const { user, logout, toggleTheme } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="flex h-14 items-center justify-between border-b border-gray-200 bg-white px-4 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center gap-2 font-semibold text-gray-800 dark:text-gray-100">
        <NotebookPen size={20} className="text-brand-600" />
        Notebook
      </div>

      <div className="flex items-center gap-3">
        <TierBadge />
        <button
          onClick={toggleTheme}
          className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
          aria-label="Toggle theme"
        >
          {user?.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <div className="hidden text-sm text-gray-600 dark:text-gray-300 sm:block">{user?.name}</div>
        <button
          onClick={handleLogout}
          className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
          aria-label="Log out"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
