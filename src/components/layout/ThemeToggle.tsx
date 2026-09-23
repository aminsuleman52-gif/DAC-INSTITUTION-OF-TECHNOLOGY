'use client';

import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '@/lib/themeContext';

export const ThemeToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === 'light';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
      title={isLight ? 'Switch to Dark Night Mode' : 'Switch to White Light Mode'}
      className={`relative p-2 rounded-xl border transition-all duration-300 flex items-center justify-center cursor-pointer ${
        isLight
          ? 'bg-amber-500/10 border-amber-500/30 text-amber-500 hover:bg-amber-500/20 shadow-sm'
          : 'bg-slate-800/80 border-slate-700 text-[#00C2FF] hover:bg-slate-800 hover:border-[#00C2FF]/40 shadow-sm'
      } ${className}`}
    >
      {isLight ? (
        <Sun className="w-4 h-4 transition-transform duration-300 rotate-0 scale-100" />
      ) : (
        <Moon className="w-4 h-4 transition-transform duration-300 -rotate-12 scale-100" />
      )}
    </button>
  );
};
