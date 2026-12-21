import type { Metadata } from "next";
import {
  EditorialFacts,
  EditorialHero,
  EditorialHosts,
  EditorialInvitation,
  EditorialMoments,
  EditorialReviews,
  EditorialVenue,
  WeddingDayStory,
} from "@/components/EditorialLanding";
import { JournalTeaser } from "@/components/LandingSections";
import { FAQ } from "@/components/PageSections";
import { PageJsonLd } from "@/components/StructuredData";
import { landingFaq } from "@/data/landing";
import { indexPage } from "@/data/site";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata({
  title: indexPage.title,
  description: indexPage.description,
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <PageJsonLd
        path="/"
        title={indexPage.title}
        description={indexPage.description}
        breadcrumbs={[{ name: "Startseite", path: "/" }]}
        faq={landingFaq}
      />
      <EditorialHero />
      <EditorialFacts />
      <WeddingDayStory />
      <EditorialVenue />
      <EditorialMoments />
      <EditorialReviews />
      <EditorialHosts />
      <JournalTeaser />
      <EditorialInvitation />
      <FAQ items={landingFaq} />
    </>
  );
}
