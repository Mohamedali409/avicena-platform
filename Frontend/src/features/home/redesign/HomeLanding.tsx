"use client";

import { MotionConfig } from "framer-motion";
import { DesignHeader } from "@/features/home/design/DesignHeader";
import { DesignFooter } from "@/features/home/design/DesignFooter";
import { MobileBottomNav } from "@/components/public/MobileBottomNav";
import { HeroSection } from "./HeroSection";
import { SpecialtiesSection } from "./SpecialtiesSection";
import { DoctorsSection } from "./DoctorsSection";
import { EcosystemBento } from "./EcosystemBento";
import { TelehealthSpotlight } from "./TelehealthSpotlight";
import { JourneyAndTrustSection } from "./JourneyAndTrustSection";
import { JoinAndPlansSection } from "./JoinAndPlansSection";
import { TestimonialsFaqCta } from "./TestimonialsFaqCta";

export function HomeLanding() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#f8fbff] text-[#0b1c30] selection:bg-primary/15 selection:text-primary">
        <DesignHeader />

        <main>
          <HeroSection />
          <SpecialtiesSection />
          <DoctorsSection />
          <EcosystemBento />
          <TelehealthSpotlight />
          <JourneyAndTrustSection />
          <JoinAndPlansSection />
          <TestimonialsFaqCta />
        </main>

        <DesignFooter />
        <MobileBottomNav />
      </div>
    </MotionConfig>
  );
}
