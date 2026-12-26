export interface NavItem {
  id: string;
  translationKey: string;
  defaultLabel: string;
  href: string;
}

export const MAIN_NAV_ITEMS: NavItem[] = [
  {
    id: 'about',
    translationKey: 'navbar.about',
    defaultLabel: 'About DITRI',
    href: '/about',
  },
  {
    id: 'schools',
    translationKey: 'navbar.schools',
    defaultLabel: 'Academic Schools',
    href: '/schools',
  },
  {
    id: 'courses',
    translationKey: 'navbar.courses',
    defaultLabel: 'Courses Marketplace',
    href: '/courses',
  },
  {
    id: 'kids',
    translationKey: 'navbar.kids',
    defaultLabel: 'School of Kids',
    href: '/school-of-kids',
  },
  {
    id: 'research',
    translationKey: 'navbar.research',
    defaultLabel: 'Research Centers',
    href: '/research',
  },
  {
    id: 'innovation',
    translationKey: 'navbar.innovation',
    defaultLabel: 'Innovation Hub',
    href: '/innovation-hub',
  },
  {
    id: 'library',
    translationKey: 'navbar.library',
    defaultLabel: 'Digital Library',
    href: '/digital-library',
  },
];

export const NAV_ACTIONS = {
  applyNow: {
    translationKey: 'common.applyNow',
    defaultLabel: 'Apply Now',
    href: '/admissions',
  },
  login: {
    translationKey: 'common.portalLogin',
    defaultLabel: 'Portal Login',
    href: '/login',
  },
} as const;
