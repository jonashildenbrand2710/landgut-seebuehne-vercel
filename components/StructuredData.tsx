import { articlePhotoStories, editorialImages } from "@/data/editorial-images";
import type { Article } from "@/data/articles";
import { imageLibrary, siteConfig, venueFacts, type SitePage } from "@/data/site";

type JsonLdNode = Record<string, unknown>;
type BreadcrumbItem = {
  name: string;
  path: string;
};

function absoluteUrl(path: string) {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${siteConfig.domain}${normalizedPath}`;
}

function imageUrl(src: string) {
  return absoluteUrl(src);
}

function JsonLd({ data }: { data: JsonLdNode | JsonLdNode[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c")
      }}
    />
  );
}

function breadcrumbSchema(items: BreadcrumbItem[]): JsonLdNode | null {
  if (items.length < 2) return null;

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path)
    }))
  };
}

function faqSchema(items?: SitePage["faqs"]): JsonLdNode | null {
  if (!items?.length) return null;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer
      }
    }))
  };
}

function compact(nodes: Array<JsonLdNode | null>) {
  return nodes.filter(Boolean) as JsonLdNode[];
}

export function SiteJsonLd() {
  const venueId = absoluteUrl("/#venue");

  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "WebSite",
            "@id": absoluteUrl("/#website"),
            url: absoluteUrl("/"),
            name: siteConfig.displayName,
            inLanguage: "de-DE",
            publisher: {
              "@id": venueId
            }
          },
          {
            "@type": ["LocalBusiness", "EventVenue"],
            "@id": venueId,
            name: siteConfig.displayName,
            url: absoluteUrl("/"),
            description: venueFacts.description,
            foundingDate: venueFacts.foundingDate,
            email: siteConfig.email,
            telephone: siteConfig.phoneInternational,
            image: imageUrl(imageLibrary.hero.src),
            logo: imageUrl(siteConfig.brand.logo.src),
            amenityFeature: venueFacts.features.map((feature) => ({
              "@type": "LocationFeatureSpecification",
              name: feature.name,
              value: feature.value
            })),
            address: {
              "@type": "PostalAddress",
              streetAddress: siteConfig.address.streetAddress,
              postalCode: siteConfig.address.postalCode,
              addressLocality: siteConfig.address.addressLocality,
              addressRegion: "Bayern",
              addressCountry: siteConfig.address.addressCountry
            },
            areaServed: [
              {
                "@type": "Place",
                name: "Mittelfranken"
              },
              {
                "@type": "Place",
                name: "Franken"
              }
            ]
          }
        ]
      }}
    />
  );
}

export function PageJsonLd({
  path,
  title,
  description,
  breadcrumbs,
  faq
}: {
  path: string;
  title: string;
  description: string;
  breadcrumbs: BreadcrumbItem[];
  faq?: SitePage["faqs"];
}) {
  const nodes = compact([
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${absoluteUrl(path)}#webpage`,
      url: absoluteUrl(path),
      name: title,
      description,
      inLanguage: "de-DE",
      about: { "@id": absoluteUrl("/#venue") },
      isPartOf: {
        "@id": absoluteUrl("/#website")
      }
    },
    breadcrumbSchema(breadcrumbs),
    faqSchema(faq)
  ]);

  return <JsonLd data={nodes} />;
}

const articlePillarImages: Record<string, keyof typeof imageLibrary> = {
  "Hochzeit in der Natur": "ceremony",
  "Planung ohne Stress": "gettingReady",
  "Location-Entscheidung": "location",
  "Seebühnen-Erfahrung": "coupleDock"
};

function articleImage(pillar: string) {
  return imageLibrary[articlePillarImages[pillar] ?? "hero"];
}

export function ArticleJsonLd({ article }: { article: Article }) {
  const path = `/hochzeitsratgeber/${article.slug}`;
  const nodes = compact([
    {
      "@context": "https://schema.org",
      "@type": "Article",
      "@id": `${absoluteUrl(path)}#article`,
      mainEntityOfPage: {
        "@id": `${absoluteUrl(path)}#webpage`
      },
      headline: article.title,
      description: article.description,
      url: absoluteUrl(path),
      inLanguage: "de-DE",
      author: {
        "@id": absoluteUrl("/#venue")
      },
      publisher: {
        "@id": absoluteUrl("/#venue")
      },
      ...(article.datePublished ? { datePublished: article.datePublished } : {}),
      ...(article.dateModified ? { dateModified: article.dateModified } : {}),
      wordCount: article.wordCount,
      articleSection: article.pillar,
      image: imageUrl(articlePhotoStories[article.slug] ? editorialImages[articlePhotoStories[article.slug].cover].src : articleImage(article.pillar).src)
    },
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${absoluteUrl(path)}#webpage`,
      url: absoluteUrl(path),
      name: article.metaTitle,
      description: article.description,
      inLanguage: "de-DE",
      isPartOf: {
        "@id": absoluteUrl("/#website")
      }
    },
    breadcrumbSchema([
      { name: "Startseite", path: "/" },
      { name: "Hochzeitsratgeber", path: "/hochzeitsratgeber" },
      { name: article.title, path }
    ]),
    faqSchema(article.faq)
  ]);

  return <JsonLd data={nodes} />;
}
