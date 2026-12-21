import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EditorialPhoto } from "@/components/EditorialPhoto";
import { imageLibrary, venueFacts } from "@/data/site";
import { landingTestimonials } from "@/data/landing";
import styles from "./EditorialLanding.module.css";

export function EditorialHero({ campaign = false }: { campaign?: boolean }) {
  return (
    <section className={styles.hero}>
      <div className={styles.heroCopy}>
        <p className={styles.eyebrow}>Landgut Seebühne · Mittelfranken</p>
        <h1>
          Euer Tag.
          <br />
          Ein See.
          <br />
          <em>Nur ihr.</em>
        </h1>
        <p className={styles.intro}>
          Heiraten zwischen Wasser, Wiesen und alten Bäumen. Ein Landgut für
          euch und eure Lieblingsmenschen – vom ersten Kribbeln bis zum letzten
          Tanz.
        </p>
        <div className={styles.actions}>
          <Link
            className={styles.primary}
            href={campaign ? "#mappe-form" : "/hochzeitsmappe"}
          >
            Hochzeitsmappe anfordern <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <Link
            className={styles.textLink}
            href={campaign ? "#telefontermin" : "/termin-buchen"}
          >
            {campaign ? "15 Minuten kennenlernen" : "Landgut besichtigen"}{" "}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <p className={styles.heroNote}>
          Ab {venueFacts.minGuests} Gästen · Eine Hochzeit pro Tag ·
          Familiengeführt seit 1996
        </p>
      </div>
      <div className={styles.heroVisual}>
        <EditorialPhoto
          image="dock"
          priority
          className={styles.heroPhoto}
          sizes="(max-width: 720px) 110vw, 80vw"
        />
        <span className={styles.photoNote}>
          Ein Ort zum
          <br />
          <em>Ja-Sagen.</em>
        </span>
        <p className={styles.photoCaption}>
          Ein echter Hochzeitstag auf der Seebühne.
        </p>
      </div>
    </section>
  );
}

export function EditorialFacts() {
  return (
    <section className={styles.facts} aria-label="Das Landgut auf einen Blick">
      {[
        [
          `${venueFacts.minGuests}–${venueFacts.maxGuests}`,
          "Gäste für euren Tag",
        ],
        ["Nur ihr", "eine Hochzeit pro Tag"],
        [`${venueFacts.overnightBeds} Betten`, "zum Bleiben vor Ort"],
        ["8.000 m²", "Park, See und Lieblingsplätze"],
      ].map(([value, label]) => (
        <div key={label}>
          <strong>{value}</strong>
          <span>{label}</span>
        </div>
      ))}
    </section>
  );
}

export function WeddingDayStory() {
  return (
    <section className={styles.story} id="euer-tag">
      <div className={styles.sectionHeading}>
        <div>
          <p className={styles.eyebrow}>Vom Ankommen bis zum Allesvergessen</p>
          <h2>
            Ein ganzer Tag.
            <br />
            <em>Ein besonderer Ort.</em>
          </h2>
        </div>
        <p>
          Kein Ortswechsel zwischen Ja-Wort und Feier. Hier wird aus vielen
          kleinen Momenten eure große Erinnerung.
        </p>
      </div>
      <div className={styles.storyGrid}>
        <article>
          <EditorialPhoto
            image="ready"
            position="50% 35%"
            sizes="(max-width: 720px) 92vw, 30vw"
          />
          <p className={styles.eyebrow}>01 / In Ruhe beginnen</p>
          <h3>Das erste Kribbeln.</h3>
          <p>
            Zeit für euch, eure Lieblingsmenschen und die Vorfreude. Euer
            Getting Ready direkt vor Ort.
          </p>
          <Link className={styles.textLink} href="/getting-ready">
            Den Morgen entdecken <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </article>
        <article>
          <EditorialPhoto
            image="ceremony"
            sizes="(max-width: 720px) 92vw, 30vw"
          />
          <p className={styles.eyebrow}>02 / Ja sagen am See</p>
          <h3>Nur dieser Moment.</h3>
          <p>
            Das Wasser im Rücken, eure Menschen vor euch. Eine freie Trauung,
            die sich nach euch anfühlt.
          </p>
          <Link className={styles.textLink} href="/trauung">
            Euren Trauplatz ansehen <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </article>
        <article>
          <EditorialPhoto
            image="dinner"
            sizes="(max-width: 720px) 92vw, 30vw"
          />
          <p className={styles.eyebrow}>03 / Zusammen feiern</p>
          <h3>Und dann: bleiben.</h3>
          <p>
            Anstoßen im Garten, Dinner im Landhaus, gemeinsam auf die
            Tanzfläche. Alles an einem Ort.
          </p>
          <Link className={styles.textLink} href="/location">
            Das Landgut kennenlernen <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </article>
      </div>
    </section>
  );
}

export function EditorialMoments() {
  return (
    <section className={styles.moments} aria-labelledby="moments-heading">
      <div className={styles.momentsHeading}>
        <p className={styles.eyebrow}>So fühlt sich Seebühne an</p>
        <h2 id="moments-heading">
          Weniger müssen.
          <br />
          <em>Mehr mittendrin sein.</em>
        </h2>
      </div>
      <div className={styles.momentGrid}>
        <EditorialPhoto
          image="toast"
          caption="Auf euch. Und aufs Zusammensein."
          sizes="(max-width: 720px) 92vw, 36vw"
        />
        <EditorialPhoto
          image="sunset"
          caption="Ein kleiner Moment nur für zwei."
          sizes="(max-width: 720px) 44vw, 23vw"
        />
        <EditorialPhoto
          image="dance"
          caption="Bis aus dem Tag eure Nacht wird."
          sizes="(max-width: 720px) 92vw, 34vw"
        />
      </div>
    </section>
  );
}

export function EditorialVenue() {
  return (
    <section className={styles.venue}>
      <div className={styles.venuePhotos}>
        <EditorialPhoto image="terrace" />
        <EditorialPhoto image="table" />
      </div>
      <div className={styles.venueCopy}>
        <p className={styles.eyebrow}>
          Leichtigkeit braucht einen guten Rahmen
        </p>
        <h2>
          Viel Natur.
          <br />
          <em>Und ein gutes Gefühl.</em>
        </h2>
        <p>
          Ob mit 30 Lieblingsmenschen oder bis zu 130 Gästen: Wir schauen
          gemeinsam, wie euer Tag auf der Seebühne aussehen kann.
        </p>
        <ul>
          <li>
            <strong>Euer Fest, euer Geschmack.</strong> Catering frei wählen –
            vier Hauscaterer stehen zur Auswahl.
          </li>
          <li>
            <strong>Das Wetter mitgedacht.</strong> Bei der Besichtigung zeigen
            wir euch geschützte Bereiche und besprechen den Plan B für eure
            Gästezahl.
          </li>
          <li>
            <strong>Den Abend ausklingen lassen.</strong> Bis zu 60 Betten auf
            dem Landgut, weitere Unterkünfte in der Umgebung.
          </li>
        </ul>
        <Link className={styles.textLink} href="/location">
          Räume und Möglichkeiten entdecken{" "}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

export function EditorialReviews() {
  return (
    <section className={styles.reviews}>
      <p className={styles.eyebrow}>Was bleibt, erzählen unsere Paare</p>
      <h2>
        Erinnerungen
        <br />
        <em>vom See.</em>
      </h2>
      <div className={styles.reviewGrid}>
        {landingTestimonials.slice(0, 2).map((review) => (
          <figure key={review.name}>
            <blockquote>„{review.quote}“</blockquote>
            <figcaption>{review.name}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function EditorialHosts() {
  return (
    <section className={styles.hosts}>
      <div className={styles.hostPhoto}>
        <Image
          src={imageLibrary.team.src}
          alt={imageLibrary.team.alt}
          width={1200}
          height={800}
          sizes="(max-width: 720px) 92vw, 42vw"
        />
      </div>
      <div>
        <p className={styles.eyebrow}>Eine Familie. Viele Liebesgeschichten.</p>
        <h2>
          Wir kennen
          <br />
          <em>dieses Kribbeln.</em>
        </h2>
        <p>
          1996 begann die Geschichte der Seebühne mit einer Hochzeit in unserer
          eigenen Familie. Heute begleiten wir euch mit derselben Freude an
          diesem Ort – und mit der Erfahrung aus vielen gemeinsamen Festen.
        </p>
        <Link className={styles.textLink} href="/uber-uns">
          Eure Gastgeber kennenlernen{" "}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

export function EditorialInvitation() {
  return (
    <section className={styles.invitation}>
      <EditorialPhoto
        image="justMarried"
        sizes="(max-width: 720px) 92vw, 40vw"
      />
      <div>
        <p className={styles.eyebrow}>
          Der nächste Schritt ist ganz persönlich
        </p>
        <h2>
          Vielleicht ist das
          <br />
          <em>euer Ort.</em>
        </h2>
        <p>
          Kommt an den See. Wir zeigen euch das Landgut und sprechen über euren
          Wunschtermin, eure Gästezahl und eure Ideen.
        </p>
        <Link className={styles.primary} href="/termin-buchen">
          Besichtigungstermin wählen <ArrowRight size={17} aria-hidden="true" />
        </Link>
        <Link className={styles.textLink} href="/hochzeitsmappe">
          Erst die Hochzeitsmappe ansehen{" "}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
