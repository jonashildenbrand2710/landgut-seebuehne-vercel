import { EditorialPhoto } from "@/components/EditorialPhoto";
import { articlePhotoStories } from "@/data/editorial-images";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageJsonLd } from "@/components/StructuredData";
import { articles } from "@/data/articles";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata({
  title: "Hochzeits-Journal: Ratgeber rund um eure Hochzeit",
  description:
    "Das Hochzeits-Journal des Landgut Seebühne: Ratgeber zu Location-Entscheidung, freier Trauung, Outdoor-Hochzeit und Planung ohne Stress.",
  path: "/hochzeitsratgeber"
});

export default function RatgeberIndexPage() {
  return (
    <>
      <PageJsonLd
        path="/hochzeitsratgeber"
        title="Hochzeits-Journal: Ratgeber rund um eure Hochzeit"
        description="Das Hochzeits-Journal des Landgut Seebühne: Ratgeber zu Location-Entscheidung, freier Trauung, Outdoor-Hochzeit und Planung ohne Stress."
        breadcrumbs={[
          { name: "Startseite", path: "/" },
          { name: "Hochzeits-Journal", path: "/hochzeitsratgeber" }
        ]}
      />
      <section className="subpage-hero ratgeber-hero">
        <div className="section-inner">
          <p className="eyebrow dark">Hochzeits-Journal</p>
          <h1>Ein gutes Gefühl.<br /><em>Ein klarer Plan.</em></h1>
          <p>
            Gedanken, Erfahrungen und echte Einblicke vom Landgut. Für die Entscheidungen,
            die euren Hochzeitstag leichter machen.
          </p>
        </div>
      </section>
      <section className="section-band article-index-section">
        <div className="section-inner">
          <div className="article-grid">
            {articles.map((article) => (
              <article className="article-card article-card-with-photo" key={article.slug}>
                {articlePhotoStories[article.slug] ? <Link className="article-card-photo-link" href={`/hochzeitsratgeber/${article.slug}`} aria-label={article.title}><EditorialPhoto image={articlePhotoStories[article.slug].cover} className="article-card-photo" sizes="(max-width: 720px) 92vw, 33vw" position={articlePhotoStories[article.slug].cover === "ready" ? "50% 30%" : "50% 50%"} /></Link> : null}
                <p>{article.pillar}</p>
                <h2>{article.title}</h2>
                <span>{article.description}</span>
                <small>
                  {article.readingTime} · {article.wordCount.toLocaleString("de-DE")} Wörter
                </small>
                <Link href={`/hochzeitsratgeber/${article.slug}`}>
                  Artikel lesen <ArrowRight aria-hidden="true" size={16} />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
