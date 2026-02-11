'use client';

import { useLocale } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

import { usePathname, useRouter } from '@/i18n/routing';

export default function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleChange = (nextLocale: string) => {
    router.replace(pathname, { locale: nextLocale });
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="text-foreground bg-card border-border hover:bg-muted flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors"
        aria-label="Select Language"
      >
        <span className="text-lg leading-none">
          {locale === 'en' ? '🇺🇸' : '🇩🇪'}
        </span>
        <span className="hidden md:inline">
          {locale === 'en' ? 'English' : 'Deutsch'}
        </span>
        <svg
          className={`text-muted-foreground h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {isOpen && (
        <div className="bg-card border-border animate-in fade-in zoom-in-95 absolute right-0 z-50 mt-2 w-36 rounded-md border py-1 shadow-lg duration-100">
          <button
            onClick={() => handleChange('en')}
            className={`hover:bg-muted flex w-full items-center gap-3 px-4 py-2 text-left text-sm transition-colors ${locale === 'en' ? 'bg-muted/50 font-semibold text-blue-600' : 'text-foreground'}`}
          >
            <span className="text-lg leading-none">🇺🇸</span>
            English
          </button>
          <button
            onClick={() => handleChange('de')}
            className={`hover:bg-muted flex w-full items-center gap-3 px-4 py-2 text-left text-sm transition-colors ${locale === 'de' ? 'bg-muted/50 font-semibold text-blue-600' : 'text-foreground'}`}
          >
            <span className="text-lg leading-none">🇩🇪</span>
            Deutsch
          </button>
        </div>
      )}
    </div>
  );
}
