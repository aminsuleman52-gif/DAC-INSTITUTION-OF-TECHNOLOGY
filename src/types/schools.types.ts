export type CourseLevel = 'Foundational' | 'Professional' | 'Executive';
export type DeliveryMode = 'Hybrid' | 'Online Self-Paced' | 'Live Laboratory';

export interface CurriculumModule {
  id: string;
  moduleNumber: number;
  title: string;
  topics: string[];
  durationWeeks: number;
  labProjectsCount: number;
}

export interface ProgramItem {
  id: string;
  slug: string;
  name: string;
  level: CourseLevel;
  duration: string;
  priceUSD: number;
  priceETB: number;
  mode: DeliveryMode;
  description: string;
  prerequisites: string[];
  modules: CurriculumModule[];
  targetCertifications: string[];
}

export interface SchoolCategoryDetail {
  name: string;
  focus: string;
  tag?: string;
  iconName?: string;
}

export interface SchoolData {
  id: string;
  slug: string;
  title: string;
  dean: string;
  shortDesc: string;
  detailedOverview: string;
  keyPillars: string[];
  categories?: SchoolCategoryDetail[];
  programs: ProgramItem[];
  careerPaths: string[];
  labs: string[];
}