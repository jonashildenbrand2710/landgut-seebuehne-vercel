import { EditorialPageHero } from "@/components/EditorialPageHero";
import { EditorialPhoto } from "@/components/EditorialPhoto";
import { pagePhotoStories } from "@/data/editorial-images";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CTASection, FAQ, SectionBand } from "@/components/PageSections";
import { Hero } from "@/components/Hero";
import { ArticleRelatedLinks } from "@/components/MarkdownArticle";
import { PageJsonLd } from "@/components/StructuredData";
import { getPageBySlug, isPublicSitePageSlug, sitePages } from "@/data/site";
import { pageMetadata } from "@/lib/page-metadata";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return sitePages
    .filter((page) => !["hochzeitsmappe", "hochzeitslocation"].includes(page.slug))
    .map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getPageBySlug(slug);
  if (!page) return {};

  return pageMetadata({
    title: page.title,
    description: page.description,
    path: `/${page.slug}`,
    noindex: page.noindex || !isPublicSitePageSlug(page.slug)
  });
}

export default async function DynamicPage({ params }: PageProps) {
  const { slug } = await params;
  const page = getPageBySlug(slug);
  if (!page) notFound();
  const isIndexablePage = !page.noindex && isPublicSitePageSlug(page.slug);

  return (
    <>
      {isIndexablePage ? (
        <PageJsonLd
          path={`/${page.slug}`}
          title={page.title}
          description={page.description}
          breadcrumbs={[
            { name: "Startseite", path: "/" },
            { name: page.navTitle ?? page.title, path: `/${page.slug}` }
          ]}
          faq={page.faqs}
        />
      ) : null}
      {pagePhotoStories[slug] ? (
        <EditorialPageHero page={page} />
      ) : (
        <Hero
          eyebrow={page.heroEyebrow}
          title={page.heroTitle}
          text={page.heroText}
          imageKey={page.imageKey}
          primaryCta={page.primaryCta}
          secondaryCta={page.secondaryCta}
          allowDirectActions={page.slug === "termin-buchen"}
        />
      )}
      {pagePhotoStories[slug] ? (
        <section className="editorial-page-gallery" aria-label="Einblicke auf dem Landgut">
          {pagePhotoStories[slug].map((photo) => (
            <EditorialPhoto
              key={photo.image}
              image={photo.image}
              className={photo.image === "dance" ? "editorial-photo--landscape" : ""}
              caption={photo.caption}
              sizes="(max-width: 720px) 92vw, 30vw"
            />
          ))}
        </section>
      ) : null}
      {page.sections.map((section, index) => (
        <SectionBand
          section={section}
          index={index}
          key={`${page.slug}-${index}-${section.title || "section"}`}
        />
      ))}
      <FAQ items={page.faqs} />
      <ArticleRelatedLinks links={page.relatedLinks ?? []} />
      {!["datenschutz", "impressum"].includes(page.slug) ? (
        <CTASection allowDirectActions={page.slug === "termin-buchen"} />
      ) : null}
    </>
  );
}
