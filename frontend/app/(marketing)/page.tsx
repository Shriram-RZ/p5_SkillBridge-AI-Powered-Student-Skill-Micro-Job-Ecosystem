import { CTA } from "@/components/landing/cta";
import { FAQ } from "@/components/landing/faq";
import { Features } from "@/components/landing/features";
import { Hero } from "@/components/landing/hero";
import { MarketplaceDemo } from "@/components/landing/marketplace-demo";
import { PortfolioDemo } from "@/components/landing/portfolio-demo";
import { Pricing } from "@/components/landing/pricing";
import { RoadmapDemo } from "@/components/landing/roadmap-demo";
import { SkillDemo } from "@/components/landing/skill-demo";
import { Testimonials } from "@/components/landing/testimonials";

export default function LandingPage() {
  return (
    <>
      <Hero />
      <Features />
      <SkillDemo />
      <RoadmapDemo />
      <MarketplaceDemo />
      <PortfolioDemo />
      <Testimonials />
      <Pricing />
      <FAQ />
      <CTA />
    </>
  );
}
