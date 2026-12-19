import type { Metadata } from "next";
import { BRAND_CONFIG } from "@/config/brand";
import { JsonLd } from "@/components/site/JsonLd";
import { getOrganizationSchema, getWebSiteSchema } from "@/services/seo-schema";
import { HomeAnnouncements } from "@/components/home/HomeAnnouncements";
import { ExperienceBanner } from "@/components/home/ExperienceBanner";
import { HomeFatwa } from "@/components/home/HomeFatwa";
import { FeatureCards } from "@/components/home/FeatureCards";
import { FeaturedBlogs } from "@/components/home/FeaturedBlogs";
import { FeaturedCourses } from "@/components/home/FeaturedCourses";
import { FeaturedResources } from "@/components/home/FeaturedResources";
import { FeaturedBooks } from "@/components/home/FeaturedBooks";
import { HomeAbout } from "@/components/home/HomeAbout";
import { HomeDailyInspiration } from "@/components/home/HomeDailyInspiration";
import { HeroWave } from "@/components/home/HeroWave";
import { HomeHero } from "@/components/home/HomeHero";
import { LearnAccordion } from "@/components/home/LearnAccordion";
import { StudentTestimonials } from "@/components/home/StudentTestimonials";
import {
  getCachedFeaturedHomepageCourses as getFeaturedHomepageCourses,
  getCachedHomepageDailyInspiration as getHomepageDailyInspiration,
} from "@/services/home-content";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    title: BRAND_CONFIG.seo.defaultTitle,
    description: BRAND_CONFIG.seo.defaultDescription,
    url: "/",
    siteName: BRAND_CONFIG.name,
    type: "website",
    locale: "en_IN",
    images: [{ url: BRAND_CONFIG.seo.openGraphImage, width: 1200, height: 630, alt: BRAND_CONFIG.seo.defaultTitle }],
  },
  twitter: {
    card: "summary_large_image",
    title: BRAND_CONFIG.seo.defaultTitle,
    description: BRAND_CONFIG.seo.defaultDescription,
    images: [BRAND_CONFIG.seo.openGraphImage],
  },
};

export default async function HomePage() {
  const [featuredCourses, dailyInspiration] = await Promise.all([
    getFeaturedHomepageCourses(),
    getHomepageDailyInspiration(),
  ]);

  return (
    <>
      <JsonLd data={[getOrganizationSchema(), getWebSiteSchema()]} />
      <HomeHero />
      <HeroWave />
      <FeatureCards />
      <HomeDailyInspiration inspiration={dailyInspiration} />
      <FeaturedCourses courses={featuredCourses} />
      <HomeAnnouncements />
      <FeaturedBlogs />
      <FeaturedResources />
      <FeaturedBooks />
      <HomeFatwa />
      <HomeAbout />
      <ExperienceBanner />
      <StudentTestimonials />
      <LearnAccordion />
    </>
  );
}
