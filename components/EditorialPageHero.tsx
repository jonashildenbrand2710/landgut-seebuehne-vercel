import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { imageLibrary, type SitePage } from "@/data/site";

export function EditorialPageHero({ page }: { page: SitePage }) {
  const image = imageLibrary[page.imageKey];
  return (
    <section className="editorial-page-hero">
      <div>
        <p className="eyebrow dark">{page.heroEyebrow}</p>
        <h1>{page.heroTitle}</h1>
        <p>{page.heroText}</p>
        <Link className="button primary" href="/termin-buchen">
          Landgut persönlich erleben <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
      <div className="editorial-page-hero-image">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          preload
          sizes="(max-width: 720px) 92vw, 48vw"
          style={{
            objectPosition:
              page.slug === "getting-ready" ? "50% 30%" : "50% 50%",
          }}
        />
      </div>
    </section>
  );
}
