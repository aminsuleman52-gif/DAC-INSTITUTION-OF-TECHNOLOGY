import React from 'react';
import { HeroSection } from '@/components/home/HeroSection';
import { ImpactStats } from '@/components/home/ImpactStats';
import { SchoolsGrid } from '@/components/home/SchoolsGrid';
import { ResearchHighlights } from '@/components/home/ResearchHighlights';
import { InnovationSpotlight } from '@/components/home/InnovationSpotlight';
import { SocialFeedWidget } from '@/components/home/SocialFeedWidget';

export default function HomePage() {
  return (
    <div className="space-y-16 pb-20">
      <HeroSection />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        <ImpactStats />
        <SchoolsGrid />
        <ResearchHighlights />
        <InnovationSpotlight />
        <SocialFeedWidget />
      </div>
    </div>
  );
}
