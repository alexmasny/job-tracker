'use client';

import { useLocale } from 'next-intl';
import { useRouter, usePathname } from '@/i18n/routing';
import { useState, useRef, useEffect } from 'react';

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
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleChange = (nextLocale: string) => {
        router.replace(pathname, { locale: nextLocale });
        setIsOpen(false);
    };

    return (
        <div className="relative" ref={ref}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-foreground bg-card border border-border rounded-md hover:bg-muted transition-colors"
                aria-label="Select Language"
            >
                <span className="text-lg leading-none">{locale === 'en' ? '🇺🇸' : '🇩🇪'}</span>
                <span className="hidden md:inline">{locale === 'en' ? 'English' : 'Deutsch'}</span>
                <svg className={`w-4 h-4 text-muted-foreground transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-36 bg-card border border-border rounded-md shadow-lg z-50 py-1 animate-in fade-in zoom-in-95 duration-100">
                    <button
                        onClick={() => handleChange('en')}
                        className={`w-full text-left px-4 py-2 text-sm hover:bg-muted transition-colors flex items-center gap-3 ${locale === 'en' ? 'bg-muted/50 font-semibold text-blue-600' : 'text-foreground'}`}
                    >
                        <span className="text-lg leading-none">🇺🇸</span>
                        English
                    </button>
                    <button
                        onClick={() => handleChange('de')}
                        className={`w-full text-left px-4 py-2 text-sm hover:bg-muted transition-colors flex items-center gap-3 ${locale === 'de' ? 'bg-muted/50 font-semibold text-blue-600' : 'text-foreground'}`}
                    >
                        <span className="text-lg leading-none">🇩🇪</span>
                        Deutsch
                    </button>
                </div>
            )}
        </div>
    );
}
