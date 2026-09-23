export interface ResearchProject {
  id: string;
  title: string;
  leadResearcher: string;
  leadAffiliation: string;
  status: 'Active' | 'Peer-Reviewed' | 'Prototyped' | 'Commercialized';
  focusSector: 'Health' | 'Agri' | 'Security' | 'Government' | 'Robotics';
  summary: string;
  publicationDate?: string;
  downloadableDocUrl?: string;
}

export interface ResearchCenterData {
  id: string;
  slug: string;
  name: string;
  leadDirector: string;
  tagline: string;
  strategicObjective: string;
  focusAreas: string[];
  activeProjects: ResearchProject[];
  partnerships: string[];
}