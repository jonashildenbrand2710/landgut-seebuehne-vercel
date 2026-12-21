import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import { EditorialHero, EditorialFacts, EditorialMoments, WeddingDayStory } from "@/components/EditorialLanding";
import { BookingFunnel } from "@/components/BookingFunnel";
import { HochzeitsmappeForm } from "@/components/HochzeitsmappeForm";
import { getBookingFlowConfig } from "@/data/booking-flow";
import { landingTestimonials } from "@/data/landing";
import { imageLibrary, venueFacts, venueFaqs } from "@/data/site";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Eure Hochzeit am See in Mittelfranken",
  description: "Feiert exklusiv auf dem Landgut Seebühne: 30 bis 130 Gäste, freie Trauung am See und 60 Betten. Hochzeitsmappe anfordern oder 15 Minuten kennenlernen.",
  alternates: { canonical: "/hochzeitslocation" },
  openGraph: { title: "Euer Ja-Wort. Euer See. Euer Tag.", url: "/hochzeitslocation", images: [{ url: imageLibrary.hero.src, alt: imageLibrary.hero.alt }] }
};

export default function HochzeitslocationPage() {
  const phoneFlow = getBookingFlowConfig("phone");
  return (
    <article className={styles.page}>
      <EditorialHero campaign />
      <EditorialFacts />
      <WeddingDayStory />

      <section className={styles.mappeSection} aria-labelledby="mappe-heading">
        <div className={styles.mappeCopy}>
          <p className={styles.eyebrow}>Der erste Blick in euren Hochzeitstag</p>
          <h2 id="mappe-heading">Ein gutes Gefühl beginnt<br /><em>mit einem klaren Bild.</em></h2>
          <p>Wie könnte sich euer Tag auf der Seebühne anfühlen? Unsere Hochzeitsmappe nimmt euch mit an den See – mit Einblicken, Ideen und Antworten für eure Planung.</p>
          <ul className={styles.checklist}>
            <li><Check aria-hidden="true" size={18} /> Freie Trauung, Empfang und Feier an einem Ort</li>
            <li><Check aria-hidden="true" size={18} /> Inspiration für euren Ablauf und eure Gestaltung</li>
            <li><Check aria-hidden="true" size={18} /> In Ruhe lesen und gemeinsam weiterträumen</li>
          </ul>
          <div className={styles.detailImage}><Image src={imageLibrary.ceremony.src} alt={imageLibrary.ceremony.alt} fill sizes="(max-width: 800px) 90vw, 45vw" /></div>
        </div>
        <div className={styles.form}><HochzeitsmappeForm /></div>
      </section>

      <EditorialMoments />

      <section className={styles.reviews} aria-labelledby="reviews-heading">
        <p className={styles.eyebrow}>Erinnerungen, die bleiben</p>
        <h2 id="reviews-heading">So haben Paare<br /><em>ihren Tag erlebt.</em></h2>
        <div className={styles.reviewGrid}>
          {landingTestimonials.slice(0, 2).map((review) => <figure key={review.name}>
            <span className={styles.quoteMark} aria-hidden="true">“</span>
            <blockquote>{review.quote}</blockquote><figcaption>{review.name}</figcaption>
          </figure>)}
        </div>
      </section>

      <section className={styles.faq} aria-labelledby="faq-heading">
        <div><p className={styles.eyebrow}>Gut zu wissen</p><h2 id="faq-heading">Eure Fragen.<br /><em>Ein erster Überblick.</em></h2></div>
        <div>
          <details><summary>Wie viele Gäste können mit uns feiern?</summary><p>Auf dem Landgut feiern wir Hochzeiten mit {venueFacts.minGuests} bis {venueFacts.maxGuests} Gästen. Gemeinsam schauen wir, welcher Rahmen zu eurer Gesellschaft passt.</p></details>
          {venueFaqs.filter((faq) => ["Feiern mehrere Hochzeitsgesellschaften gleichzeitig auf dem Landgut?", "Sind freie Trauung und Hochzeitsfeier am selben Ort möglich?", "Können Hochzeitsgäste vor Ort übernachten?"].includes(faq.question)).map((faq) => <details key={faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}
          <details><summary>Können wir das Catering selbst wählen?</summary><p>Ja, das Catering ist frei wählbar. Vier Hauscaterer stehen euch zur Auswahl. Eure Vorstellungen besprechen wir gern im persönlichen Gespräch.</p></details>
          <details><summary>Wie erfahren wir, ob unser Wunschtermin frei ist?</summary><p>Bucht ein unverbindliches 15-minütiges Telefonat. Wir sprechen über euren Wunschtermin, eure Gästezahl und die nächsten Schritte. Der Kalender unten reserviert ein Telefonat, noch keinen Hochzeitstermin.</p></details>
        </div>
      </section>

      <section className={styles.bookingSection} id="telefontermin" aria-labelledby="booking-heading">
        <div className={styles.bookingIntro}>
          <p className={styles.eyebrow}>15 Minuten für eure ersten Fragen</p>
          <h2 id="booking-heading">Passt die Seebühne<br /><em>zu eurem Hochzeitstraum?</em></h2>
          <p>Lasst uns euren Wunschtermin und eure Ideen besprechen. Wählt einen freien Telefontermin – wir rufen euch an. Persönlich und unverbindlich.</p>
        </div>
        <div className={styles.booking}><BookingFunnel {...phoneFlow} /></div>
        <p className={styles.quietLink}>Lieber erst in Ruhe lesen? <Link href="#mappe-form">Hochzeitsmappe anfordern</Link></p>
      </section>
    </article>
  );
}
