'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, ArrowRight, ShoppingCart, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { LanguageSwitcher } from './LanguageSwitcher';
import { MobileDrawer } from './MobileDrawer';
import { ProfileDropdown } from './ProfileDropdown';
import { ThemeToggle } from './ThemeToggle';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/lib/authContext';
import { ROLE_PORTAL_PATHS, type UserRole } from '@/lib/authConfig';

interface RoleNavLink {
	id: string;
	label: string;
	href: string;
}

function getRoleResponsibilityLinks(role: UserRole, locale: string): RoleNavLink[] {
	switch (role) {
		case 'admin':
			return [
				{ id: 'overview', label: 'Admin Console', href: `/${locale}/admin` },
				{ id: 'users', label: 'Users & Staff', href: `/${locale}/admin?tab=users` },
				{ id: 'sme', label: 'SME Audits', href: `/${locale}/admin?tab=sme` },
				{ id: 'schools', label: 'Schools', href: `/${locale}/admin?tab=schools` },
				{ id: 'payments', label: 'Payments', href: `/${locale}/admin?tab=transactions` },
				{ id: 'certs', label: 'Certificates', href: `/${locale}/admin?tab=certificates` },
			];
		case 'instructor':
			return [
				{ id: 'studio', label: 'Instructor Studio', href: `/${locale}/instructor` },
				{ id: 'builder', label: 'Course Builder', href: `/${locale}/instructor/course-builder` },
				{ id: 'grading', label: 'Grading Center', href: `/${locale}/instructor/grading` },
				{ id: 'settings', label: 'Settings', href: `/${locale}/instructor/settings` },
			];
		case 'sme':
			return [
				{ id: 'reviews', label: 'Curriculum Reviews', href: `/${locale}/sme` },
				{ id: 'courses', label: 'Course Audits', href: `/${locale}/sme?tab=courses` },
				{ id: 'assessments', label: 'Assessment QA', href: `/${locale}/sme?tab=assessments` },
				{ id: 'settings', label: 'Settings', href: `/${locale}/sme/settings` },
			];
		case 'school_admin':
			return [
				{ id: 'overview', label: 'School Overview', href: `/${locale}/school-admin` },
				{ id: 'admissions', label: 'Admissions', href: `/${locale}/school-admin?tab=admissions` },
				{ id: 'consents', label: 'Guardian Consents', href: `/${locale}/school-admin?tab=consents` },
				{ id: 'programs', label: 'School Programs', href: `/${locale}/school-admin?tab=programs` },
			];
		default:
			return [
				{ id: 'dashboard', label: 'My Dashboard', href: `/${locale}/student` },
				{ id: 'mycourses', label: 'My Courses', href: `/${locale}/student/courses` },
				{ id: 'exams', label: 'Exams & Labs', href: `/${locale}/student/assessments` },
				{ id: 'billing', label: 'Billing', href: `/${locale}/student/billing` },
				{ id: 'certs', label: 'Certificates', href: `/${locale}/student/certificates` },
				{ id: 'catalog', label: 'Course Catalog', href: `/${locale}/courses` },
			];
	}
}

const ROLE_DASHBOARD_LABELS: Record<UserRole, string> = {
	admin: 'Open Admin Console',
	instructor: 'Open Instructor Studio',
	student: 'Open Student Dashboard',
	sme: 'Open SME Dashboard',
	school_admin: 'Open School Admin',
};

export function Navbar() {
	const { locale, localeCode, t, changeLocale } = useTranslation();
	const { isLoggedIn, user } = useAuth();
	const pathname = usePathname();
	const [isDrawerOpen, setIsDrawerOpen] = useState(false);

	const publicNavLinks = [
		{ id: 'home', label: t('navbar.home', 'Home'), href: `/${locale}`, exact: true },
		{ id: 'courses', label: t('navbar.coursesShort', 'Courses'), href: `/${locale}/courses`, exact: false },
		{ id: 'schools', label: t('navbar.schoolsShort', 'Schools'), href: `/${locale}/schools`, exact: false },
		{ id: 'kids', label: t('navbar.kidsShort', 'Kids (6–18)'), href: `/${locale}/school-of-kids`, exact: false },
		{ id: 'research', label: t('navbar.researchShort', 'Research'), href: `/${locale}/research`, exact: false },
		{ id: 'innovation', label: t('navbar.innovationShort', 'Innovation'), href: `/${locale}/innovation-hub`, exact: false },
		{ id: 'about', label: t('navbar.aboutShort', 'About'), href: `/${locale}/about`, exact: false },
	];

	const isActiveLink = (href: string, exact: boolean) => {
		if (!pathname) return false;
		if (exact) return pathname === href || pathname === `${href}/`;
		return pathname.startsWith(href);
	};

	const rolePortalHref = user ? `/${locale}${ROLE_PORTAL_PATHS[user.role] || '/student'}` : `/${locale}`;
	const roleLinks = isLoggedIn && user ? getRoleResponsibilityLinks(user.role, locale) : null;

	return (
		<>
			<header className="sticky top-0 z-40 pt-3 px-3 sm:px-6 pointer-events-none dac-header-shell">
				<div className="dac-floating-nav pointer-events-auto mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 rounded-2xl border border-slate-800/90 bg-[#0A162D]/90 px-4 sm:px-5 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.45)] transition-colors duration-300">
					{/* Left Brand: Routes signed-in users straight to their responsibility portal */}
					<Link href={rolePortalHref} className="flex items-center gap-2.5 group shrink-0">
						<div className="rounded-lg bg-black px-1.5 py-1 border border-emerald-400/25 shadow-md group-hover:border-emerald-400/60 transition">
							<img
								src="/branding/dac-logo.png"
								alt="DAC Institute of Technology, Research and Innovation"
								className="h-7 w-auto object-contain"
							/>
						</div>
						<div className="hidden xl:flex items-baseline gap-1 text-sm font-black tracking-tight whitespace-nowrap">
							<span className="text-white">DAC</span>
							<span className="text-[#38BDF8]">
								{isLoggedIn && user ? 'Workspace' : 'Institution'}
							</span>
						</div>
					</Link>

					{/* Center Navigation: Blocked public website navbar when signed in — shows Role Responsibilities instead */}
					<nav className="hidden lg:flex items-center gap-1 xl:gap-1.5 text-[13px] font-medium">
						{roleLinks
							? roleLinks.map((item) => (
									<Link
										key={item.id}
										href={item.href}
										className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap ${
											isActiveLink(item.href.split('?')[0], false)
												? 'dac-nav-active bg-white/10 text-white font-semibold'
												: 'text-slate-300 hover:text-white hover:bg-white/5'
										}`}
									>
										{item.label}
									</Link>
							  ))
							: publicNavLinks.map((item) => {
									const active = isActiveLink(item.href, item.exact);
									return (
										<Link
											key={item.id}
											href={item.href}
											className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap ${
												active
													? 'dac-nav-active bg-white/10 text-white font-semibold'
													: 'text-slate-300 hover:text-white hover:bg-white/5'
											}`}
										>
											{item.label}
										</Link>
									);
							  })}
					</nav>

					{/* Right Controls */}
					<div className="hidden lg:flex items-center gap-2 shrink-0">
						{(!isLoggedIn || user?.role === 'student') && (
							<Link
								href={`/${locale}/cart`}
								aria-label="Course Cart"
								className="dac-icon-btn h-9 w-9 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center text-slate-300 hover:text-white hover:border-[#38BDF8]/60 transition"
							>
								<ShoppingCart className="w-4 h-4" />
							</Link>
						)}

						<LanguageSwitcher currentLocale={localeCode} onSelectLocale={changeLocale} />
						<ThemeToggle />

						{isLoggedIn && user ? (
							<>
								<ProfileDropdown />
								<Link
									href={rolePortalHref}
									className="dac-blue-cta inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-xs shadow-lg shadow-blue-600/25 transition whitespace-nowrap"
								>
									<ShieldCheck className="w-3.5 h-3.5" />
									{ROLE_DASHBOARD_LABELS[user.role]}
									<ArrowRight className="w-3.5 h-3.5" />
								</Link>
							</>
						) : (
							<Link
								href={`/${locale}/login`}
								className="dac-blue-cta inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-xs shadow-lg shadow-blue-600/25 hover:scale-[1.02] active:scale-95 transition whitespace-nowrap"
							>
								{t('common.signIn', 'Sign in')}
								<ArrowRight className="w-3.5 h-3.5" />
							</Link>
						)}
					</div>

					{/* Mobile Controls */}
					<div className="flex items-center gap-2 lg:hidden">
						{(!isLoggedIn || user?.role === 'student') && (
							<Link
								href={`/${locale}/cart`}
								aria-label="Course Cart"
								className="p-2 rounded-lg border border-white/10 bg-white/5 text-slate-300"
							>
								<ShoppingCart className="h-4 w-4" />
							</Link>
						)}
						<ThemeToggle />
						<button
							type="button"
							aria-label="Open navigation menu"
							onClick={() => setIsDrawerOpen(true)}
							className="p-2 text-slate-300 hover:text-white"
						>
							<Menu className="h-6 w-6" />
						</button>
					</div>
				</div>
			</header>
			<MobileDrawer
				isOpen={isDrawerOpen}
				onClose={() => setIsDrawerOpen(false)}
				currentLocale={localeCode}
				onSelectLocale={changeLocale}
			/>
		</>
	);
}
