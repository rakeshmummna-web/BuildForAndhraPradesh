import React from 'react';
import { Navbar } from '@/components/Navbar';
import { HeroSection } from '@/components/HeroSection';
import { AboutInnovationSection } from '@/components/AboutInnovationSection';
import { PhasesSection } from '@/components/PhasesSection';
import { ThirtyDayTimeline } from '@/components/ThirtyDayTimeline';
import { PrizesPerksSection } from '@/components/PrizesPerksSection';
import { FaqSection } from '@/components/FaqSection';
import { Footer } from '@/components/Footer';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar />
      <main>
        <HeroSection />
        <AboutInnovationSection />
        <PhasesSection />
        <ThirtyDayTimeline />
        <PrizesPerksSection />
        <FaqSection />
      </main>
      <Footer />
    </div>
  );
}
