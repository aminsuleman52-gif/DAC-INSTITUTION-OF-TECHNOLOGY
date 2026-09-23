'use client';

import Link from 'next/link';
import { Menu, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { LanguageSwitcher } from './LanguageSwitcher';
import { MobileDrawer } from './MobileDrawer';
import { ProfileDropdown } from './ProfileDropdown';
import { ThemeToggle } from './ThemeToggle';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/lib/authContext';
import { MAIN_NAV_ITEMS, NAV_ACTIONS } from '@/lib/navigation';

export function Navbar() {
	const { locale, localeCode, t, changeLocale } = useTranslation();
	const { isLoggedIn, hasApplied } = useAuth();
	const [isDrawerOpen, setIsDrawerOpen] = useState(false);

	const showApplyButton = !isLoggedIn && !hasApplied;

	return (
		<>
			<header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#061322]/95 backdrop-blur-md transition-colors duration-300">
				<div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
					<Link href={`/${locale}`} className="flex items-center gap-3.5 group shrink-0">
						<div className="relative flex items-center justify-center">
							<div className="absolute -inset-1 bg-gradient-to-r from-[#00C2FF] via-[#16E0BD] to-[#E5A93C] rounded-full blur-sm opacity-40 group-hover:opacity-100 transition-opacity duration-300" />
							<img
								src="/branding/dac-logo.png"
								alt="DAC Institute of Technology, Research and Innovation"
								className="relative h-11 w-11 sm:h-12 sm:w-12 object-contain rounded-full shadow-lg shadow-[#00C2FF]/30 drop-shadow-[0_4px_16px_rgba(0,194,255,0.4)] group-hover:scale-105 transition-all duration-300"
							/>
						</div>
						<div className="flex flex-col">
							<span className="text-base sm:text-lg font-black tracking-tight text-white group-hover:text-[#00C2FF] transition-colors leading-tight whitespace-nowrap">
								{t('common.instituteNameShort', 'DAC INSTITUTE')}
							</span>
						</div>
					</Link>

					<nav className="hidden items-center gap-4 lg:gap-6 text-xs font-semibold text-slate-300 lg:flex">
						{MAIN_NAV_ITEMS.map((item) => (
							<Link
								key={item.id}
								href={`/${locale}${item.href}`}
								className="hover:text-[#00C2FF] transition-colors whitespace-nowrap"
							>
								{t(item.translationKey, item.defaultLabel)}
							</Link>
						))}
					</nav>

					<div className="hidden items-center gap-3 lg:flex shrink-0">
						<LanguageSwitcher currentLocale={localeCode} onSelectLocale={changeLocale} />
						<ProfileDropdown />
						{showApplyButton && (
							<Link
								href={`/${locale}${NAV_ACTIONS.applyNow.href}`}
								className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold text-xs shadow-md shadow-[#00C2FF]/20 hover:opacity-90 hover:scale-[1.02] active:scale-95 transition-all whitespace-nowrap"
							>
								{t(NAV_ACTIONS.applyNow.translationKey, NAV_ACTIONS.applyNow.defaultLabel)}
								<ArrowRight className="w-3.5 h-3.5" />
							</Link>
						)}
					</div>

					<div className="flex items-center gap-2 lg:hidden">
						<ThemeToggle />
						<button type="button" aria-label="Open navigation menu" onClick={() => setIsDrawerOpen(true)} className="p-2 text-slate-300">
							<Menu className="h-6 w-6" />
						</button>
					</div>
				</div>
			</header>
			<MobileDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} currentLocale={localeCode} onSelectLocale={changeLocale} />
		</>
	);
}
