'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';

interface LanguageSwitcherProps {
  currentLocale: string;
  onSelectLocale: (locale: 'EN' | 'OM' | 'AM' | 'AR') => void;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ currentLocale, onSelectLocale }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const options = [
    { code: 'EN', label: 'English', sub: 'English' },
    { code: 'OM', label: 'Afaan Oromo', sub: 'Oromoo' },
    { code: 'AM', label: 'አማርኛ (Amharic)', sub: 'Amharic' },
    { code: 'AR', label: 'العربية (Arabic)', sub: 'Arabic' },
  ];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 text-xs font-semibold text-slate-200 bg-slate-800/90 hover:bg-slate-700 px-3 py-2 rounded-lg border border-slate-700 transition focus:outline-none focus:ring-1 focus:ring-[#00C2FF] cursor-pointer"
        aria-label="Select Language"
      >
        <Globe className="w-3.5 h-3.5 text-[#00C2FF]" />
        <span>{currentLocale}</span>
        <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-52 bg-[#0A2540] border border-slate-700 rounded-xl shadow-2xl py-1.5 z-50">
          <div className="px-3 py-1 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
            Language / Afaan / ቋንቋ / اللغة
          </div>
          {options.map((opt) => {
            const isSelected = currentLocale.toUpperCase() === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => {
                  onSelectLocale(opt.code as 'EN' | 'OM' | 'AM' | 'AR');
                  setIsOpen(false);
                }}
                className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between transition cursor-pointer ${
                  isSelected ? 'bg-[#00C2FF]/15 text-[#00C2FF] font-bold' : 'text-slate-200 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <span>{opt.label}</span>
                {isSelected && <Check className="w-3.5 h-3.5 text-[#00C2FF]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
