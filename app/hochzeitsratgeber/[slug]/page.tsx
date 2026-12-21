import type { Metadata } from "next";
import Link from "next/link";
import { EditorialPhoto } from "@/components/EditorialPhoto";
import { articlePhotoStories, editorialImages } from "@/data/editorial-images";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  ArticleFinalCta,
  ArticleMarkdown,
  ArticleRelatedLinks,
  type ArticleRelatedLink
} from "@/components/MarkdownArticle";
import { FAQ } from "@/components/PageSections";
import { ArticleJsonLd } from "@/components/StructuredData";
import { articles, getArticle } from "@/data/articles";
import { pageMetadata } from "@/lib/page-metadata";

type ArticlePageProps = {
  params: Promise<{ slug: string }>;
};

const defaultRelatedLinks: ArticleRelatedLink[] = [
  {
    href: "/hochzeitsmappe",
    label: "Hochzeitsmappe",
    description: "Persönlicher Online-Begleiter mit Überblick, Ablaufideen und Fragen für euren Planungsstart."
  },
  {
    href: "/location",
    label: "Hochzeitslocation am See",
    description: "So erlebt ihr See, Garten und Landhaus persönlich vor Ort."
  },
  {
    href: "/termin-buchen",
    label: "Besichtigung buchen",
    description: "Freien Termin wählen und direkt im Kalender eintragen."
  }
];

const relatedLinksBySlug: Record<string, ArticleRelatedLink[]> = {
  "freie-trauung-am-see": [
    {
      href: "/trauung",
      label: "Freie Trauung am Landgut Seebühne",
      description: "So verbinden sich Trauung am See und Hochzeitsfeier vor Ort."
    },
    defaultRelatedLinks[1],
    defaultRelatedLinks[2]
  ],
  "hochzeitslocation-besichtigen-fragen": [
    {
      href: "/hochzeitsmappe",
      label: "Hochzeitsmappe",
      description: "Orientierung für eure Planung vor der persönlichen Besichtigung."
    },
    defaultRelatedLinks[1],
    defaultRelatedLinks[2]
  ],
  "getting-ready-vor-ort": [
    {
      href: "/getting-ready",
      label: "Getting Ready vor Ort",
      description: "Ruhiger in den Hochzeitstag starten und unnötige Wege vermeiden."
    },
    defaultRelatedLinks[0],
    defaultRelatedLinks[2]
  ],
  "plan-b-regen-gartenhochzeit": [
    defaultRelatedLinks[1],
    defaultRelatedLinks[0],
    defaultRelatedLinks[2]
  ],
  "hochzeitslocation-aus-gaestesicht": [
    defaultRelatedLinks[1],
    defaultRelatedLinks[0],
    defaultRelatedLinks[2]
  ],
  "gastgeber-sein-am-hochzeitstag": [
    defaultRelatedLinks[0],
    defaultRelatedLinks[1],
    defaultRelatedLinks[2]
  ],
  "eine-hochzeit-pro-tag-exklusivitaet": [
    defaultRelatedLinks[0],
    defaultRelatedLinks[1],
    defaultRelatedLinks[2]
  ],
  "hochzeitslocation-vergleichen-ohne-nur-auf-preise-zu-schauen": defaultRelatedLinks
};

function relatedLinksForArticle(slug: string) {
  return relatedLinksBySlug[slug] ?? defaultRelatedLinks;
}

export function generateStaticParams() {
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};

  const base = pageMetadata({
    title: article.metaTitle,
    description: article.description,
    path: `/hochzeitsratgeber/${article.slug}`
  });

  return {
    ...base,
    openGraph: {
      ...base.openGraph,
      type: "article",
      title: article.title,
      publishedTime: article.datePublished,
      modifiedTime: article.dateModified,
      images: articlePhotoStories[slug] ? [{ ...editorialImages[articlePhotoStories[slug].cover], url: editorialImages[articlePhotoStories[slug].cover].src }] : base.openGraph?.images
    }
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();
  const relatedLinks = relatedLinksForArticle(article.slug);
  const photos = articlePhotoStories[article.slug];

  return (
    <>
      <ArticleJsonLd article={article} />
      <article className="article-page">
        <div className="article-header">
          <Link href="/hochzeitsratgeber">
            <ArrowLeft aria-hidden="true" size={16} />
            Hochzeits-Journal
          </Link>
          <p className="eyebrow dark">{article.pillar}</p>
          <h1>{article.title}</h1>
          <p>{article.description}</p>
          <div className="article-meta" aria-label="Artikelinformationen">
            <span>Von <Link href="/uber-uns">Landgut Seebühne</Link></span>
            <span>{article.readingTime}</span>
            <span>{article.wordCount.toLocaleString("de-DE")} Wörter</span>
            {article.dateModified ? (
              <span>
                Aktualisiert am{" "}
                <time dateTime={article.dateModified}>
                  {new Date(`${article.dateModified}T12:00:00`).toLocaleDateString("de-DE", {
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                  })}
                </time>
              </span>
            ) : null}
          </div>
        </div>
        {photos ? <EditorialPhoto image={photos.cover} caption={photos.caption} priority className="article-cover-photo" position={photos.cover === "ready" ? "50% 32%" : "50% 50%"} sizes="(max-width: 1100px) 94vw, 1100px" /> : null}
        <ArticleMarkdown blocks={article.blocks} photos={photos} />
      </article>
      <ArticleRelatedLinks links={relatedLinks} />
      <ArticleFinalCta blocks={article.ctaBlocks} />
      <FAQ items={article.faq} />
    </>
  );
}
