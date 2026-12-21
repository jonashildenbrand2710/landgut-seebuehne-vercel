import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BedDouble, Check, Heart, Users, Utensils } from "lucide-react";
import { BookingFunnel } from "@/components/BookingFunnel";
import { HochzeitsmappeForm } from "@/components/HochzeitsmappeForm";
import { getBookingFlowConfig } from "@/data/booking-flow";
import { landingTestimonials } from "@/data/landing";
import { imageLibrary, venueFacts, venueFaqs } from "@/data/site";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Eure Hochzeit am See in Mittelfranken",
  description: "Feiert exklusiv auf dem Landgut Seebühne: bis zu 130 Gäste, freie Trauung am See und 60 Betten. Hochzeitsmappe anfordern oder 15 Minuten kennenlernen.",
  alternates: { canonical: "/hochzeitslocation" },
  openGraph: { title: "Euer Ja-Wort. Euer See. Euer Tag.", url: "/hochzeitslocation", images: [{ url: imageLibrary.hero.src, alt: imageLibrary.hero.alt }] }
};

const facts = [
  { icon: Users, value: `Bis zu ${venueFacts.maxGuests}`, label: "Gäste, die mit euch feiern" },
  { icon: BedDouble, value: `${venueFacts.overnightBeds} Betten`, label: "zum Bleiben auf dem Landgut" },
  { icon: Heart, value: "Nur eure Hochzeit", label: "keine Parallelveranstaltungen" },
  { icon: Utensils, value: "Catering nach Wahl", label: `${venueFacts.houseCaterers} Hauscaterer stehen zur Auswahl` }
];

export default function HochzeitslocationPage() {
  const phoneFlow = getBookingFlowConfig("phone");
  return (
    <article className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroImage}>
          <Image src={imageLibrary.hero.src} alt={imageLibrary.hero.alt} fill preload sizes="100vw" quality={85} />
        </div>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>Eure Hochzeitslocation in Mittelfranken</p>
          <h1>Euer Ja-Wort.<br />Euer See.<br /><em>Euer Tag.</em></h1>
          <p className={styles.intro}>Ein Landgut nur für euch. Freie Trauung am See, Platz für bis zu 130 Gäste und ein Fest, das sich ganz nach euch anfühlt.</p>
          <div className={styles.actions}>
            <a className={styles.primary} href="#mappe-form">Hochzeitsmappe (PDF) anfordern <ArrowRight size={18} aria-hidden="true" /></a>
            <a className={styles.secondary} href="#telefontermin">Telefontermin vereinbaren</a>
          </div>
          <p className={styles.heroNote}>Vestenbergsgreuth · 8.000 m² Park · Eine Hochzeit pro Tag</p>
        </div>
      </section>

      <section className={styles.facts} aria-label="Das Landgut auf einen Blick">
        {facts.map(({ icon: Icon, value, label }) => <div key={value}>
          <Icon size={24} strokeWidth={1.4} aria-hidden="true" /><strong>{value}</strong><span>{label}</span>
        </div>)}
      </section>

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
          <details><summary>Wie viele Gäste können mit uns feiern?</summary><p>Auf dem Landgut ist Platz für bis zu {venueFacts.maxGuests} Hochzeitsgäste. Gemeinsam schauen wir, welcher Rahmen zu eurer Gesellschaft passt.</p></details>
          {venueFaqs.filter((_, index) => [1, 2, 4].includes(index)).map((faq) => <details key={faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}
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
