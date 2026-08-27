import { Hero } from "@/components/site/sections/hero";
import { LogoMarquee } from "@/components/site/sections/logo-marquee";
import { WhyChooseUs } from "@/components/site/sections/why-choose-us";
import { FeaturedCourses } from "@/components/site/sections/featured-courses";
import { PlatformFeatures } from "@/components/site/sections/platform-features";
import { Testimonials } from "@/components/site/sections/testimonials";
import { Faq } from "@/components/site/sections/faq";
import { CtaSection } from "@/components/site/sections/cta";

export const dynamic = "force-dynamic";

export default function HomePage() {
  return (
    <>
      <Hero />
      <LogoMarquee />
      <WhyChooseUs />
      <FeaturedCourses />
      <PlatformFeatures />
      <Testimonials />
      <Faq />
      <CtaSection />
    </>
  );
}
